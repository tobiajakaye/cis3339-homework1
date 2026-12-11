// Shared JSON serialization: expose `id`, hide Mongo internals.
module.exports = {
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
};
