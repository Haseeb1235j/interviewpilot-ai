import pdf from 'pdf-parse';

export async function parsePDF(buffer) {
  try {
    const data = await pdf(buffer);
    return data.text;
  } catch (error) {
    throw new Error(`PDF Parsing failed: ${error.message}`);
  }
}
