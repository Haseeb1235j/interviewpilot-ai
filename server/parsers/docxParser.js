import mammoth from 'mammoth';

export async function parseDocx(buffer) {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  } catch (error) {
    throw new Error(`DOCX Parsing failed: ${error.message}`);
  }
}
