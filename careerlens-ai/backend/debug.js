const { PrismaClient } = require('@prisma/client');
const axios = require('axios');
const prisma = new PrismaClient();

async function debugAnalysis() {
  const analysis = await prisma.analysis.findFirst({
    orderBy: { created_at: 'desc' },
    include: { resume: true }
  });

  if (!analysis) return console.log('No analysis found');

  console.log('Testing python endpoint for analysis:', analysis.id);
  const payload = {
    analysisId: analysis.id,
    fileUrl: analysis.resume.file_url,
    jobRole: analysis.job_role,
    targetCompany: analysis.target_company || 'Tech',
    userId: analysis.resume.user_id
  };
  
  console.log('Sending Payload:', payload);

  try {
    const res = await axios.post('http://localhost:8000/api/analyse', payload);
    console.log('SUCCESS');
  } catch(err) {
    console.log('FAILED with:', err.response?.status);
    console.log('ERROR DATA:', err.response?.data);
  }
}
debugAnalysis();
