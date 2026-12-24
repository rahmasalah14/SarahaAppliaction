import { UserModel } from "../../DB/model/user.model.js";
import * as base from "./base.repository.js";

// ==================== CREATE ====================

export const create = async ({ data = [{}], options = { validateBeforeSave: true } } = {}) => {
  return await base.create({ model: UserModel, data, options });
};

export const createOne = async ({ data = {}, options = { validateBeforeSave: true } } = {}) => {
  return await base.createOne({ model: UserModel, data, options });
};

// ==================== READ ====================

export const findOne = async ({ filter = {}, options = {} } = {}) => {
  return await base.findOne({ model: UserModel, filter, options });
};

export const findById = async ({ id, options = {} } = {}) => {
  return await base.findById({ model: UserModel, id, options });
};

export const find = async ({ filter = {}, options = {} } = {}) => {
  return await base.find({ model: UserModel, filter, options });
};

// ==================== UPDATE ====================

export const updateOne = async ({ filter = {}, data = {}, options = {} } = {}) => {
  return await base.updateOne({ model: UserModel, filter, data, options });
};

export const updateMany = async ({ filter = {}, data = {}, options = {} } = {}) => {
  return await base.updateMany({ model: UserModel, filter, data, options });
};

export const findOneAndUpdate = async ({ filter = {}, data = {}, options = {} } = {}) => {
  return await base.findOneAndUpdate({ model: UserModel, filter, data, options });
};

export const findByIdAndUpdate = async ({ id, data = {}, options = {} } = {}) => {
  return await base.findByIdAndUpdate({ model: UserModel, id, data, options });
};

// ==================== DELETE ====================

export const deleteOne = async ({ filter = {}, options = {} } = {}) => {
  return await base.deleteOne({ model: UserModel, filter, options });
};

export const deleteMany = async ({ filter = {}, options = {} } = {}) => {
  return await base.deleteMany({ model: UserModel, filter, options });
};

export const findOneAndDelete = async ({ filter = {}, options = {} } = {}) => {
  return await base.findOneAndDelete({ model: UserModel, filter, options });
};

export const findByIdAndDelete = async ({ id, options = {} } = {}) => {
  return await base.findByIdAndDelete({ model: UserModel, id, options });
};

// ==================== COUNT ====================

export const countDocuments = async ({ filter = {} } = {}) => {
  return await base.countDocuments({ model: UserModel, filter });
};

export const estimatedDocumentCount = async () => {
  return await base.estimatedDocumentCount({ model: UserModel });
};

// ==================== DISTINCT ====================

export const distinct = async ({ field, filter = {} } = {}) => {
  return await base.distinct({ model: UserModel, field, filter });
};

// ==================== EXISTS ====================

export const exists = async ({ filter = {} } = {}) => {
  return await base.exists({ model: UserModel, filter });
};

// ==================== AGGREGATE ====================

export const aggregate = async ({ pipeline = [], options = {} } = {}) => {
  return await base.aggregate({ model: UserModel, pipeline, options });
};