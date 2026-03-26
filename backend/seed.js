const neo4j = require('neo4j-driver');
const dotenv = require('dotenv');
const { v4: uuidv4 } = require('uuid');

dotenv.config();

const driver = neo4j.driver(
    process.env.NEO4J_URI,
    neo4j.auth.basic(process.env.NEO4J_USER, process.env.NEO4J_PASSWORD)
);

const seed = async () => {
    const session = driver.session();
    try {
        console.log('Clearing database...');
        await session.run('MATCH (n) DETACH DELETE n');

        console.log('Seeding Departments...');
        const csId = uuidv4();
        const engId = uuidv4();
        const now = new Date().toISOString();

        await session.run(
            `CREATE (d:Department {id: $id, name: $name, code: $code, createdAt: $now, updatedAt: $now})`,
            { id: csId, name: 'Computer Science', code: 'CS', now }
        );
        await session.run(
            `CREATE (d:Department {id: $id, name: 'English Literature', code: 'ENG', createdAt: $now, updatedAt: $now})`,
            { id: engId, name: 'English Literature', code: 'ENG', now }
        );

        console.log('Seeding Courses...');
        const cs101Id = uuidv4();
        const eng101Id = uuidv4();

        await session.run(
            `MATCH (d:Department {id: $deptId})
             CREATE (c:Course {id: $id, courseCode: $code, courseName: $name, credits: 3, createdAt: $now, updatedAt: $now})
             CREATE (d)-[:OFFERS]->(c)`,
            { deptId: csId, id: cs101Id, code: 'CS101', name: 'Introduction to Programming', now }
        );
        await session.run(
            `MATCH (d:Department {id: $deptId})
             CREATE (c:Course {id: $id, courseCode: $code, courseName: $name, credits: 3, createdAt: $now, updatedAt: $now})
             CREATE (d)-[:OFFERS]->(c)`,
            { deptId: engId, id: eng101Id, code: 'ENG101', name: 'Academic Writing', now }
        );

        console.log('Seeding Faculty...');
        const profId = uuidv4();
        await session.run(
            `MATCH (d:Department {id: $deptId})
             MATCH (c:Course {id: $courseId})
             CREATE (f:Faculty {id: $id, name: $name, address: 'Building A', createdAt: $now, updatedAt: $now})
             CREATE (f)-[:BELONGS_TO]->(d)
             CREATE (f)-[:TEACHES]->(c)`,
            { deptId: csId, courseId: cs101Id, id: profId, name: 'Dr. Alan Turing', now }
        );

        console.log('Seeding Students...');
        const studId = uuidv4();
        await session.run(
            `MATCH (c:Course {id: $courseId})
             CREATE (s:Student {id: $id, studentId: 'S1001', name: 'John Doe', email: 'john@example.com', createdAt: $now, updatedAt: $now})
             CREATE (s)-[:ENROLLED_IN]->(c)`,
            { courseId: cs101Id, id: studId, now }
        );

        console.log('Database seeded successfully!');
    } catch (error) {
        console.error('Error seeding database:', error);
    } finally {
        await session.close();
        await driver.close();
    }
};

seed();
