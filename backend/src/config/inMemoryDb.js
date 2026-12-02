// Embedded zero-latency in-memory MongoDB compatibility engine
const bcrypt = require('bcryptjs');

let isInMemoryActive = false;

function generateObjectId() {
  const timestamp = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
  const random = Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  return timestamp + random;
}

class InMemoryCollection {
  constructor(name) {
    this.name = name;
    this.docs = [];
  }

  _matches(doc, query = {}) {
    if (!query || Object.keys(query).length === 0) return true;

    for (const [key, val] of Object.entries(query)) {
      if (key === '$or') {
        const matchesAny = val.some(subQuery => this._matches(doc, subQuery));
        if (!matchesAny) return false;
        continue;
      }

      if (key === '_id') {
        const idVal = doc._id ? doc._id.toString() : '';
        const targetVal = val ? val.toString() : '';
        if (idVal !== targetVal) return false;
        continue;
      }

      const docVal = doc[key];

      if (val && typeof val === 'object' && val.$regex) {
        const regex = new RegExp(val.$regex, val.$options || '');
        if (!regex.test(String(docVal || ''))) return false;
        continue;
      }

      if (val && typeof val === 'object' && val.$gte !== undefined) {
        if (!(docVal >= val.$gte)) return false;
        continue;
      }

      if (docVal !== val) return false;
    }

    return true;
  }

  countDocuments(query = {}) {
    const count = this.docs.filter(d => this._matches(d, query)).length;
    return Promise.resolve(count);
  }

  find(query = {}) {
    return new InMemoryQuery(this, query);
  }

  findOne(query = {}) {
    return new InMemorySingleQuery(this, query);
  }

  findById(id) {
    return new InMemorySingleQuery(this, { _id: id });
  }

  async create(data) {
    if (Array.isArray(data)) {
      return this.insertMany(data);
    }
    const doc = {
      _id: generateObjectId(),
      createdAt: new Date(),
      updatedAt: new Date(),
      ...JSON.parse(JSON.stringify(data))
    };

    if (this.name === 'User') {
      if (doc.role === 'Admin') {
        doc.privileges = {
          canManageColors: true,
          canManagePatterns: true,
          canManageUsers: true,
          canViewAnalytics: true
        };
      }
      doc.savedProjects = doc.savedProjects || [];
      doc.favouriteColors = doc.favouriteColors || [];
      doc.favouritePatterns = doc.favouritePatterns || [];
      doc.status = doc.status || 'active';
    }

    if (this.name === 'Color' && doc.hex && !doc.rgb) {
      let hex = doc.hex.replace('#', '');
      if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
      const num = parseInt(hex, 16);
      doc.rgb = { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
    }

    this.docs.push(doc);
    return this._wrapDoc(doc);
  }

  async insertMany(array) {
    const created = [];
    for (const item of array) {
      const doc = await this.create(item);
      created.push(doc);
    }
    return created;
  }

  async findByIdAndUpdate(id, update, options = {}) {
    const idStr = id ? id.toString() : '';
    const doc = this.docs.find(d => d._id.toString() === idStr);
    if (!doc) return null;

    this._applyUpdate(doc, update);
    return this._wrapDoc(doc);
  }

  async findOneAndUpdate(query, update, options = {}) {
    let doc = this.docs.find(d => this._matches(d, query));
    if (!doc && options.upsert) {
      doc = {
        _id: generateObjectId(),
        createdAt: new Date(),
        ...query
      };
      this.docs.push(doc);
    }
    if (!doc) return null;

    this._applyUpdate(doc, update);
    return this._wrapDoc(doc);
  }

  async findByIdAndDelete(id) {
    const idStr = id ? id.toString() : '';
    const index = this.docs.findIndex(d => d._id.toString() === idStr);
    if (index > -1) {
      const [removed] = this.docs.splice(index, 1);
      return this._wrapDoc(removed);
    }
    return null;
  }

  _applyUpdate(doc, update) {
    if (update.$push) {
      for (const [k, v] of Object.entries(update.$push)) {
        if (!Array.isArray(doc[k])) doc[k] = [];
        doc[k].push(v);
      }
    }
    if (update.$pull) {
      for (const [k, v] of Object.entries(update.$pull)) {
        if (Array.isArray(doc[k])) {
          doc[k] = doc[k].filter(item => {
            const itemStr = item?._id ? item._id.toString() : (item ? item.toString() : '');
            const targetStr = v?._id ? v._id.toString() : (v ? v.toString() : '');
            return itemStr !== targetStr;
          });
        }
      }
    }
    for (const [k, v] of Object.entries(update)) {
      if (!k.startsWith('$')) {
        doc[k] = v;
      }
    }
    doc.updatedAt = new Date();
  }

  _wrapDoc(raw) {
    if (!raw) return null;
    const copy = JSON.parse(JSON.stringify(raw));
    const collection = this;

    const wrapped = {
      ...copy,
      _id: raw._id,
      matchPassword: async function (entered) {
        return await bcrypt.compare(entered, raw.passwordHash);
      },
      save: async function () {
        const idx = collection.docs.findIndex(d => d._id.toString() === raw._id.toString());
        if (idx > -1) {
          raw.updatedAt = new Date();
          Object.assign(raw, this);
          collection.docs[idx] = raw;
        }
        return wrapped;
      }
    };
    return wrapped;
  }

  async aggregate(pipeline = []) {
    let result = JSON.parse(JSON.stringify(this.docs));

    for (const stage of pipeline) {
      if (stage.$match) {
        result = result.filter(d => this._matches(d, stage.$match));
      } else if (stage.$group) {
        const groups = {};
        const groupKey = stage.$group._id;

        for (const item of result) {
          let keyVal = null;
          if (typeof groupKey === 'string' && groupKey.startsWith('$')) {
            const prop = groupKey.slice(1);
            keyVal = item[prop];
          } else if (groupKey && typeof groupKey === 'object' && groupKey.$dateToString) {
            const dateProp = groupKey.$dateToString.date.slice(1);
            const d = new Date(item[dateProp]);
            keyVal = d.toISOString().split('T')[0];
          }

          if (!groups[keyVal]) {
            groups[keyVal] = { _id: keyVal, count: 0, totalTrials: 0, actionsCount: 0 };
          }
          groups[keyVal].count += 1;
          groups[keyVal].actionsCount += 1;

          if (stage.$group.totalTrials && stage.$group.totalTrials.$sum) {
            const sumField = stage.$group.totalTrials.$sum.slice(1);
            groups[keyVal].totalTrials += (item[sumField] || 0);
          }
        }
        result = Object.values(groups);
      } else if (stage.$project) {
        result = result.map(item => {
          const projected = { ...item };
          if (stage.$project.numberOfTrials) {
            projected.numberOfTrials = item.trials ? item.trials.length : 0;
          }
          return projected;
        });
      } else if (stage.$sort) {
        const [sortKey, sortDir] = Object.entries(stage.$sort)[0];
        result.sort((a, b) => {
          if (a[sortKey] < b[sortKey]) return sortDir === 1 ? -1 : 1;
          if (a[sortKey] > b[sortKey]) return sortDir === 1 ? 1 : -1;
          return 0;
        });
      }
    }
    return result;
  }
}

class InMemoryQuery {
  constructor(collection, query) {
    this._collection = collection;
    this._query = query;
    this._sortCriteria = null;
    this._limitCount = null;
    this._selectFields = null;
  }

  select(fields) {
    this._selectFields = fields;
    return this;
  }

  sort(sortCriteria) {
    this._sortCriteria = sortCriteria;
    return this;
  }

  limit(n) {
    this._limitCount = n;
    return this;
  }

  populate(field, select) {
    return this;
  }

  _execute() {
    let docs = this._collection.docs.filter(d => this._collection._matches(d, this._query));

    if (this._sortCriteria) {
      const entries = typeof this._sortCriteria === 'object'
        ? Object.entries(this._sortCriteria)
        : this._sortCriteria.split(' ').map(s => [s.replace('-', ''), s.startsWith('-') ? -1 : 1]);

      docs.sort((a, b) => {
        for (const [key, dir] of entries) {
          const valA = a[key] !== undefined ? a[key] : '';
          const valB = b[key] !== undefined ? b[key] : '';
          if (valA < valB) return dir === 1 ? -1 : 1;
          if (valA > valB) return dir === 1 ? 1 : -1;
        }
        return 0;
      });
    }

    if (this._limitCount !== null) {
      docs = docs.slice(0, this._limitCount);
    }

    if (this._selectFields) {
      const fieldList = this._selectFields.split(' ');
      const exclude = fieldList.filter(f => f.startsWith('-')).map(f => f.slice(1));
      const include = fieldList.filter(f => !f.startsWith('-') && f.trim());

      docs = docs.map(doc => {
        const copy = { ...doc };
        exclude.forEach(f => delete copy[f]);
        if (include.length > 0) {
          const filtered = { _id: doc._id };
          include.forEach(f => { filtered[f] = doc[f]; });
          return filtered;
        }
        return copy;
      });
    }

    return docs.map(d => this._collection._wrapDoc(d));
  }

  then(resolve, reject) {
    return Promise.resolve(this._execute()).then(resolve, reject);
  }
}

class InMemorySingleQuery {
  constructor(collection, query) {
    this._collection = collection;
    this._query = query;
    this._selectFields = null;
  }

  select(fields) {
    this._selectFields = fields;
    return this;
  }

  populate(field, select) {
    return this;
  }

  _execute() {
    const raw = this._collection.docs.find(d => this._collection._matches(d, this._query));
    if (!raw) return null;

    let doc = { ...raw };
    if (this._selectFields) {
      const fieldList = this._selectFields.split(' ');
      const exclude = fieldList.filter(f => f.startsWith('-')).map(f => f.slice(1));
      const include = fieldList.filter(f => !f.startsWith('-') && f.trim());

      exclude.forEach(f => delete doc[f]);
      if (include.length > 0) {
        const filtered = { _id: doc._id };
        include.forEach(f => { filtered[f] = doc[f]; });
        doc = filtered;
      }
    }

    return this._collection._wrapDoc(doc);
  }

  then(resolve, reject) {
    return Promise.resolve(this._execute()).then(resolve, reject);
  }
}

const collections = {
  User: new InMemoryCollection('User'),
  Project: new InMemoryCollection('Project'),
  Color: new InMemoryCollection('Color'),
  Pattern: new InMemoryCollection('Pattern'),
  ActivityLog: new InMemoryCollection('ActivityLog'),
  SystemSetting: new InMemoryCollection('SystemSetting')
};

function enableInMemoryFallback() {
  if (isInMemoryActive) return;
  isInMemoryActive = true;
  console.log('⚡ Activating embedded zero-latency in-memory MongoDB compatibility engine.');

  const User = require('../models/User');
  const Project = require('../models/Project');
  const Color = require('../models/Color');
  const Pattern = require('../models/Pattern');
  const ActivityLog = require('../models/ActivityLog');
  const SystemSetting = require('../models/SystemSetting');

  const models = { User, Project, Color, Pattern, ActivityLog, SystemSetting };

  for (const [name, model] of Object.entries(models)) {
    const col = collections[name];
    model.countDocuments = col.countDocuments.bind(col);
    model.find = col.find.bind(col);
    model.findOne = col.findOne.bind(col);
    model.findById = col.findById.bind(col);
    model.create = col.create.bind(col);
    model.insertMany = col.insertMany.bind(col);
    model.findByIdAndUpdate = col.findByIdAndUpdate.bind(col);
    model.findOneAndUpdate = col.findOneAndUpdate.bind(col);
    model.findByIdAndDelete = col.findByIdAndDelete.bind(col);
    model.aggregate = col.aggregate.bind(col);
  }
}

module.exports = {
  collections,
  enableInMemoryFallback
};
