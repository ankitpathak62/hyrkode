// Run explicitly from the workspace root with node --env-file=.env apps/api/prisma/seed-job-preview.mjs
import { PrismaClient } from '@prisma/client';

if (process.env.NODE_ENV !== 'development' ||
    !['localhost', '127.0.0.1'].includes(new URL(process.env.DATABASE_URL).hostname)) {
  throw new Error('Preview data is available only in a local development database.');
}

const noida = 'Noida, Uttar Pradesh';
const rows = [
  ['google', 'Software Developer (SDE-1)', noida, 'React,Node.js,JavaScript,MongoDB,DSA,System Design', 0, 2, 12, 18, 'Build scalable, high-performance products used by millions of people worldwide.', 'Design, develop and maintain scalable software solutions.|Write clean, efficient and testable code.|Collaborate with cross-functional teams.|Participate in code reviews and improve product quality.'],
  ['microsoft', 'Backend Developer', noida, 'Node.js,Express,MongoDB,Docker', 1, 3, 15, 25, 'Build reliable APIs and distributed services for collaborative cloud applications.', 'Design API contracts and data models.|Monitor service health and troubleshoot production issues.|Test and deploy containerized services.'],
  ['indeed', 'Full Stack Developer', noida, 'React,Node.js,SQL,Git', 1, 3, 10, 16, 'Work on accessible search and matching tools for candidates and employers.', 'Build reusable components.|Tune database queries.|Write regression tests for core search flows.'],
  ['amazon', 'Frontend Developer', 'Bengaluru, Karnataka', 'React,TypeScript,HTML,CSS', 1, 3, 12, 19, 'Improve the shopping experience across desktop and mobile browsers.', 'Implement product pages.|Measure rendering performance.|Test across browsers.', 'PENDING'],
  ['amazon', 'Software Engineer', noida, 'DSA,Java,Spring Boot,SQL', 0, 2, 16, 22, 'Develop services for an order processing platform with high transaction volumes.', 'Build Java services.|Design event-driven workflows.|Monitor latency and reliability.'],
  ['adobe', 'Data Analyst Intern', 'Hyderabad, Telangana', 'Python,SQL,Excel,Tableau', 0, 1, 3, 5, 'Explore product usage data to help the design team understand adoption.', 'Validate data sources.|Build weekly reports.|Present findings to product managers.', 'ACTIVE', 'Internship'],
  ['flipkart', 'Java Developer', 'Bengaluru, Karnataka', 'Java,Spring Boot,REST,SQL', 3, 5, 19, 28, 'Develop inventory services to support online sellers during seasonal demand.', 'Model stock movements.|Design REST endpoints.|Review reliability metrics.'],
  ['infosys', 'Python Developer', 'Pune, Maharashtra', 'Python,Django,SQL,Git', 0, 1, 5, 8, 'Develop internal automation for business reporting and data quality.', 'Implement Django views.|Write unit tests.|Support data imports.', 'ACTIVE', 'Contract'],
  ['zoho', 'UI Engineer', 'Remote', 'JavaScript,CSS,Figma,HTML', 1, 3, 8, 12, 'Create a consistent interface for a suite of business applications.', 'Document components.|Test keyboard navigation.|Optimize styles for phones.', 'ACTIVE', 'Part-time'],
  ['atlassian', 'Senior Software Engineer', 'Remote', 'Java,AWS,PostgreSQL,System Design', 5, 8, 28, 40, 'Design services for a collaborative project management product.', 'Plan schema changes.|Mentor engineers.|Investigate production incidents.'],
  ['tcs', 'Software Development Intern', noida, 'Java,Python,SQL,Git', 0, 1, 2, 4, 'Join a mentoring team to build and test web applications.', 'Implement small features.|Document test cases.|Attend sprint reviews.', 'ACTIVE', 'Internship'],
  ['swiggy', 'React Developer', 'Remote', 'React,Redux,TypeScript,Git', 1, 3, 8, 15, 'Build an order tracking interface for delivery partners.', 'Connect real-time status updates.|Test low-bandwidth scenarios.', 'ACTIVE', 'Freelance'],
  ['oracle', 'Database Engineer', 'Hyderabad, Telangana', 'SQL,Linux,Python', 3, 5, 14, 22, 'Help teams deliver dependable database services.', 'Review query plans.|Automate maintenance.', 'EXPIRED'],
  ['wipro', 'QA Engineer', 'Pune, Maharashtra', 'Java,Selenium,Git', 0, 2, 5, 9, 'Test mobile workflows for enterprise customers.', 'Write test plans.|Investigate defects.', 'PENDING'],
  ['accenture', 'Cloud Engineer', 'Delhi', 'Azure,Terraform,Linux', 2, 4, 11, 17, 'Improve deployment pipelines for cloud services.', 'Prepare release plans.|Automate deployments.', 'REJECTED'],
];

const db = new PrismaClient();
try {
  const companies = await db.company.findMany({ where: { isPublished: true } });
  const data = rows.map(([slug, title, location, tags, minYears, maxYears, minLpa, maxLpa, description, tasks, status = 'ACTIVE', type = 'Full-time'], index) => ({
    id: 'eeeeeeee-0000-4000-8000-' + String(index + 1).padStart(12, '0'),
    companyId: companies.find(c => c.slug === slug).id,
    title, location, minYears, maxYears, minLpa, maxLpa, type, status,
    mode: location === 'Remote' ? 'Remote' : index % 2 ? 'Hybrid' : 'On-site',
    description, responsibilities: tasks.split('|'), skills: tags.split(','),
    sample: true, createdAt: new Date(Date.now() - (index + 2) * 86400000),
  }));
  console.log(await db.jobListing.createMany({ data, skipDuplicates: true }));
} finally {
  await db.$disconnect();
}
