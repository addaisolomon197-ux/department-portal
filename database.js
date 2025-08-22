class DepartmentDatabase {
    constructor() {
        this.dbName = 'DepartmentPortalDB';
        this.version = 1;
        this.db = null;
    }

    // Initialize the database
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = (event) => {
                console.error('Database error:', event.target.error);
                reject(event.target.error);
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;
                console.log('Database opened successfully');
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Create object stores
                if (!db.objectStoreNames.contains('students')) {
                    const studentsStore = db.createObjectStore('students', { keyPath: 'studentId' });
                    studentsStore.createIndex('email', 'email', { unique: true });
                }

                if (!db.objectStoreNames.contains('timetable')) {
                    const timetableStore = db.createObjectStore('timetable', { keyPath: 'id', autoIncrement: true });
                    timetableStore.createIndex('week', 'week', { unique: false });
                    timetableStore.createIndex('day', 'day', { unique: false });
                }

                if (!db.objectStoreNames.contains('calendar')) {
                    const calendarStore = db.createObjectStore('calendar', { keyPath: 'id', autoIncrement: true });
                    calendarStore.createIndex('date', 'date', { unique: false });
                }

                if (!db.objectStoreNames.contains('announcements')) {
                    const announcementsStore = db.createObjectStore('announcements', { keyPath: 'id', autoIncrement: true });
                    announcementsStore.createIndex('timestamp', 'timestamp', { unique: false });
                    announcementsStore.createIndex('sender', 'sender', { unique: false });
                }

                if (!db.objectStoreNames.contains('departments')) {
                    const departmentsStore = db.createObjectStore('departments', { keyPath: 'id', autoIncrement: true });
                    departmentsStore.createIndex('name', 'name', { unique: true });
                }

                console.log('Database schema created');
            };
        });
    }

    // Generic CRUD operations
    async add(storeName, data) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.add(data);

            request.onsuccess = () => resolve(request.result);
            request.onerror = (event) => reject(event.target.error);
        });
    }

    async get(storeName, key) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.get(key);

            request.onsuccess = () => resolve(request.result);
            request.onerror = (event) => reject(event.target.error);
        });
    }

    async getAll(storeName) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = (event) => reject(event.target.error);
        });
    }

    async update(storeName, key, data) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put({ ...data, id: key });

            request.onsuccess = () => resolve(request.result);
            request.onerror = (event) => reject(event.target.error);
        });
    }

    async delete(storeName, key) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(key);

            request.onsuccess = () => resolve();
            request.onerror = (event) => reject(event.target.error);
        });
    }

    // Student-specific operations
    async registerStudent(studentData) {
        return this.add('students', {
            studentId: studentData.studentId,
            name: studentData.name,
            email: studentData.email,
            password: studentData.password,
            department: studentData.department,
            year: studentData.year,
            isCourseRep: studentData.isCourseRep || false,
            createdAt: new Date().toISOString()
        });
    }

    async authenticateStudent(studentId, password) {
        const student = await this.get('students', studentId);
        if (student && student.password === password) {
            return student;
        }
        return null;
    }

    async getTimetable(week = 'current') {
        const allTimetable = await this.getAll('timetable');
        return allTimetable.filter(item => item.week === week);
    }

    async getCalendarEvents(startDate, endDate) {
        const allEvents = await this.getAll('calendar');
        return allEvents.filter(event => {
            const eventDate = new Date(event.date);
            return eventDate >= startDate && eventDate <= endDate;
        });
    }

    async getAnnouncements(limit = 10) {
        const allAnnouncements = await this.getAll('announcements');
        return allAnnouncements
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, limit);
    }

    async createAnnouncement(announcementData) {
        return this.add('announcements', {
            ...announcementData,
            timestamp: new Date().toISOString(),
            id: Date.now() // Use timestamp as ID for simplicity
        });
    }

    // Initialize with sample data
    async initializeSampleData() {
        // Check if sample data already exists
        const students = await this.getAll('students');
        if (students.length === 0) {
            // Add sample students
            await this.registerStudent({
                studentId: 'CS2023001',
                name: 'John Doe',
                email: 'john.doe@university.edu',
                password: 'password123',
                department: 'Computer Science',
                year: '3rd Year',
                isCourseRep: true
            });

            await this.registerStudent({
                studentId: 'CS2023002',
                name: 'Jane Smith',
                email: 'jane.smith@university.edu',
                password: 'password123',
                department: 'Computer Science',
                year: '2nd Year',
                isCourseRep: false
            });

            // Add sample timetable
            const sampleTimetable = [
                { week: 'current', day: 'Monday', time: '9:00-10:30', subject: 'Data Structures', room: 'CS-101', instructor: 'Dr. Smith' },
                { week: 'current', day: 'Monday', time: '11:00-12:30', subject: 'Algorithms', room: 'CS-102', instructor: 'Prof. Johnson' },
                { week: 'current', day: 'Tuesday', time: '10:00-11:30', subject: 'Web Development', room: 'LAB-201', instructor: 'Dr. Brown' },
                { week: 'next', day: 'Tuesday', time: '10:00-11:30', subject: 'AI Fundamentals', room: 'LAB-201', instructor: 'Dr. Green' }
            ];

            for (const item of sampleTimetable) {
                await this.add('timetable', item);
            }

            // Add sample calendar events
            const sampleEvents = [
                { date: new Date().toISOString().split('T')[0], title: 'Midterm Exams Start', type: 'exam', description: 'Midterm examinations begin today' },
                { date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], title: 'Project Submission', type: 'deadline', description: 'Final project submission deadline' }
            ];

            for (const event of sampleEvents) {
                await this.add('calendar', event);
            }

            console.log('Sample data initialized');
        }
    }
}

// Create global database instance
const db = new DepartmentDatabase();
