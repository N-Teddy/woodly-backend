// Columns shared by every entity, maintained by TypeORM
module.exports = {
    createdAt: { type: 'timestamptz', createDate: true },
    updatedAt: { type: 'timestamptz', updateDate: true }
};
