/**
 * ID Conversion Utilities for RepairO Orchestrator
 * Handles conversion between MongoDB ObjectIds and GUIDs for cross-service compatibility
 */

import { randomUUID } from 'crypto';

/**
 * Convert MongoDB ObjectId to GUID format for Feedback Service
 * ObjectIds are 24 character hex strings, GUIDs are 36 character with hyphens
 * @param {string} objectId - MongoDB ObjectId (24 characters)
 * @returns {string} - GUID format (36 characters with hyphens)
 */
export function objectIdToGuid(objectId) {
  if (!objectId || typeof objectId !== 'string') {
    throw new Error('Invalid ObjectId provided');
  }
  
  // Remove any existing hyphens and ensure 24 characters
  const cleanId = objectId.replace(/-/g, '');
  
  if (cleanId.length !== 24) {
    throw new Error(`ObjectId must be 24 characters, got ${cleanId.length}`);
  }
  
  // Pad with zeros to make it 32 characters for GUID format
  const paddedId = cleanId.padEnd(32, '0');
  
  // Format as GUID: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
  return `${paddedId.slice(0, 8)}-${paddedId.slice(8, 12)}-${paddedId.slice(12, 16)}-${paddedId.slice(16, 20)}-${paddedId.slice(20, 32)}`;
}

/**
 * Convert GUID back to ObjectId format (if needed)
 * @param {string} guid - GUID format
 * @returns {string} - ObjectId format (24 characters)
 */
export function guidToObjectId(guid) {
  if (!guid || typeof guid !== 'string') {
    throw new Error('Invalid GUID provided');
  }
  
  // Remove hyphens and take first 24 characters
  const cleanGuid = guid.replace(/-/g, '');
  return cleanGuid.slice(0, 24);
}

/**
 * Generate a new GUID for new records
 * @returns {string} - New GUID
 */
export function generateGuid() {
  return randomUUID();
}

/**
 * Validate if a string is a valid ObjectId format
 * @param {string} id - ID to validate
 * @returns {boolean} - True if valid ObjectId
 */
export function isValidObjectId(id) {
  if (!id || typeof id !== 'string') return false;
  return /^[0-9a-fA-F]{24}$/.test(id);
}

/**
 * Validate if a string is a valid GUID format
 * @param {string} id - ID to validate
 * @returns {boolean} - True if valid GUID
 */
export function isValidGuid(id) {
  if (!id || typeof id !== 'string') return false;
  return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/i.test(id);
}

/**
 * Smart ID conversion - detects format and converts appropriately
 * @param {string} id - ID in any format
 * @param {string} targetFormat - 'guid' or 'objectid'
 * @returns {string} - Converted ID
 */
export function convertId(id, targetFormat = 'guid') {
  if (!id) return null;
  
  if (targetFormat === 'guid') {
    if (isValidGuid(id)) return id;
    if (isValidObjectId(id)) return objectIdToGuid(id);
    throw new Error(`Cannot convert ID "${id}" to GUID format`);
  }
  
  if (targetFormat === 'objectid') {
    if (isValidObjectId(id)) return id;
    if (isValidGuid(id)) return guidToObjectId(id);
    throw new Error(`Cannot convert ID "${id}" to ObjectId format`);
  }
  
  throw new Error(`Unknown target format: ${targetFormat}`);
}

export default {
  objectIdToGuid,
  guidToObjectId,
  generateGuid,
  isValidObjectId,
  isValidGuid,
  convertId
};
