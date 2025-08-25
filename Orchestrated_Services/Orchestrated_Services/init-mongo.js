// MongoDB initialization script
db = db.getSiblingDB('repairo-users');
db.createUser({
  user: 'repairo_user',
  pwd: 'repairo_password',
  roles: [{ role: 'readWrite', db: 'repairo-users' }]
});

db = db.getSiblingDB('repairo-jobs');
db.createUser({
  user: 'repairo_job',
  pwd: 'repairo_job_password',
  roles: [{ role: 'readWrite', db: 'repairo-jobs' }]
});

print('MongoDB databases and users initialized successfully!');
