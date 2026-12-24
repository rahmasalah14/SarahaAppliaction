import { MessageModel } from "../../DB/model/message.model.js";
import * as base from "./base.repository.js";

// ==================== CREATE ====================

export const create = async ({ data = [{}], options = { validateBeforeSave: true } } = {}) => {
  return await base.create({ model: MessageModel, data, options });
};

export const createOne = async ({ data = {}, options = { validateBeforeSave: true } } = {}) => {
  return await base.createOne({ model: MessageModel, data, options });
};

// ==================== READ ====================

export const findOne = async ({ filter = {}, options = {} } = {}) => {
  return await base.findOne({ model: MessageModel, filter, options });
};

export const findById = async ({ id, options = {} } = {}) => {
  return await base.findById({ model: MessageModel, id, options });
};

export const find = async ({ filter = {}, options = {} } = {}) => {
  return await base.find({ model: MessageModel, filter, options });
};

// ==================== UPDATE ====================

export const updateOne = async ({ filter = {}, data = {}, options = {} } = {}) => {
  return await base.updateOne({ model: MessageModel, filter, data, options });
};

export const updateMany = async ({ filter = {}, data = {}, options = {} } = {}) => {
  return await base.updateMany({ model: MessageModel, filter, data, options });
};

export const findOneAndUpdate = async ({ filter = {}, data = {}, options = {} } = {}) => {
  return await base.findOneAndUpdate({ model: MessageModel, filter, data, options });
};

export const findByIdAndUpdate = async ({ id, data = {}, options = {} } = {}) => {
  return await base.findByIdAndUpdate({ model: MessageModel, id, data, options });
};

// ==================== DELETE ====================

export const deleteOne = async ({ filter = {}, options = {} } = {}) => {
  return await base.deleteOne({ model: MessageModel, filter, options });
};

export const deleteMany = async ({ filter = {}, options = {} } = {}) => {
  return await base.deleteMany({ model: MessageModel, filter, options });
};

export const findOneAndDelete = async ({ filter = {}, options = {} } = {}) => {
  return await base.findOneAndDelete({ model: MessageModel, filter, options });
};

export const findByIdAndDelete = async ({ id, options = {} } = {}) => {
  return await base.findByIdAndDelete({ model: MessageModel, id, options });
};

// ==================== COUNT ====================

export const countDocuments = async ({ filter = {} } = {}) => {
  return await base.countDocuments({ model: MessageModel, filter });
};

export const estimatedDocumentCount = async () => {
  return await base.estimatedDocumentCount({ model: MessageModel });
};

// ==================== DISTINCT ====================

export const distinct = async ({ field, filter = {} } = {}) => {
  return await base.distinct({ model: MessageModel, field, filter });
};

// ==================== EXISTS ====================

export const exists = async ({ filter = {} } = {}) => {
  return await base.exists({ model: MessageModel, filter });
};

// ==================== AGGREGATE ====================

export const aggregate = async ({ pipeline = [], options = {} } = {}) => {
  return await base.aggregate({ model: MessageModel, pipeline, options });
};