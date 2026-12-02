const fs = require('fs');
const filePath = 'frontend/angular.json';
const config = JSON.parse(fs.readFileSync(filePath, 'utf8'));

const budgets = config.projects.frontend.architect.build.configurations.production.budgets;
for (const b of budgets) {
  if (b.type === 'initial') {
    b.maximumWarning = '2MB';
    b.maximumError = '5MB';
  } else if (b.type === 'anyComponentStyle') {
    b.maximumWarning = '15kB';
    b.maximumError = '30kB';
  }
}

fs.writeFileSync(filePath, JSON.stringify(config, null, 2), 'utf8');
console.log('angular.json budgets updated successfully!');
