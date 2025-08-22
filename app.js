// Main Application Class
class DepartmentPortalApp {
    constructor() {
        this.currentStudent = null;
        this.currentView = 'login';
        this.isOnline = navigator.onLine;
        this.init();
    }

    async init() {
        await this.initializeDatabase();
        this.setupEventListeners();
        this.checkSavedLogin();
        this.setupServiceWorker();
        this.setupOnlineStatus();
        this.updateCurrentDate();
    }

    async initializeDatabase() {
        try {
            await db.init();
            await db.initializeSampleData();
            console.log('Database initialized successfully');
        } catch (error) {
            console.error('Database initialization failed:', error);
        }
    }

    setupEventListeners() {
        // Login form
        document.getElementById('login-form').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('register-btn').addEventListener('click', () => this.showRegistration());
        document.getElementById('back-to-login').addEventListener('click', () => this.showLogin());

        // Registration form
        document.getElementById('register-form').addEventListener('submit', (e) => this.handleRegistration(e));

        // Dashboard navigation
        document.getElementById('logout-btn').addEventListener('click', () => this.handleLogout());
        document.getElementById('timetable-tab').addEventListener('click', () => this.switchTab('timetable'));
        document.getElementById('calendar-tab').addEventListener('click', () => this.switchTab('calendar'));
        document.getElementById('announcements-tab').addEventListener('click', () => this.switchTab('announcements'));
        document.getElementById('profile-tab').addEventListener('click', () => this.switchTab('profile'));

        // Timetable
        document.getElementById('week-selector').addEventListener('change', () => this.loadTimetable());

        // Calendar
        document.getElementById('prev-month').addEventListener('click', () => this.navigateMonth(-1));
        document.getElementById('next-month').addEventListener('click', () => this.navigateMonth(1));

        // Announcements
        document.getElementById('new-announcement-btn').addEventListener('click', () => this.showAnnouncementForm());
        document.getElementById('cancel-announcement').addEventListener('click', () => this.hideAnnouncementForm());
        document.getElementById('send-announcement-btn').addEventListener('click', () => this.sendAnnouncement());
    }

    setupServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/service-worker.js')
                .then((registration) => {
                    console.log('SW registered: ', registration);
                })
                .catch((registrationError) => {
                    console.log('SW registration failed: ', registrationError);
                });
        }
    }

    setupOnlineStatus() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.updateOnlineStatus();
            this.syncData();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.updateOnlineStatus();
        });

        this.updateOnlineStatus();
    }

    updateOnlineStatus() {
        const statusElement = document.getElementById('online-status');
        if (statusElement) {
            statusElement.textContent = this.isOnline ? 'Online' : 'Offline';
            statusElement.className = this.isOnline ? 
                'online-indicator' : 'offline-indicator';
        }
    }

    async syncData() {
        // Placeholder for data synchronization when online
        console.log('Syncing data...');
    }

    async checkSavedLogin() {
        const savedStudent = localStorage.getItem('currentStudent');
        if (savedStudent) {
            this.currentStudent = JSON.parse(savedStudent);
            this.showDashboard();
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        const studentId = document.getElementById('student-id').value;
        const password = document.getElementById('password').value;

        this.showLoading('Logging in...');

        try {
            const student = await db.authenticateStudent(studentId, password);
            if (student) {
                this.currentStudent = student;
                localStorage.setItem('currentStudent', JSON.stringify(student));
                this.showDashboard();
            } else {
                this.showError('Invalid student ID or password');
            }
        } catch (error) {
            this.showError('Login failed. Please try again.');
            console.error('Login error:', error);
        } finally {
            this.hideLoading();
        }
    }

    async handleRegistration(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const studentData = {
            studentId: formData.get('student-id'),
            name: formData.get('full-name'),
            email: formData.get('email'),
            password: formData.get('password'),
            confirmPassword: formData.get('confirm-password'),
            department: formData.get('department'),
            year: formData.get('year'),
            isCourseRep: formData.get('is-course-rep') === 'on'
        };

        // Validation
        if (studentData.password !== studentData.confirmPassword) {
            this.showError('Passwords do not match');
            return;
        }

        if (studentData.password.length < 6) {
            this.showError('Password must be at least 6 characters long');
            return;
        }

        this.showLoading('Creating account...');

        try {
            await db.registerStudent(studentData);
            this.showSuccess('Registration successful! Please login.');
            this.showLogin();
        } catch (error) {
            if (error.name === 'ConstraintError') {
                this.showError('Student ID or email already exists');
            } else {
                this.showError('Registration failed. Please try again.');
            }
            console.error('Registration error:', error);
        } finally {
            this.hideLoading();
        }
    }

    handleLogout() {
        this.currentStudent = null;
        localStorage.removeItem('currentStudent');
        this.showLogin();
        document.getElementById('student-id').value = '';
        document.getElementById('password').value = '';
    }

    showLogin() {
        this.hideAllScreens();
        document.getElementById('login-screen').classList.remove('hidden');
        this.currentView = 'login';
    }

    showRegistration() {
        this.hideAllScreens();
        document.getElementById('registration-screen').classList.remove('hidden');
        this.currentView = 'registration';
    }

    showDashboard() {
        this.hideAllScreens();
        document.getElementById('dashboard').classList.remove('hidden');
        document.getElementById('student-name').textContent = this.currentStudent.name;
        this.updateUserRole();
        this.loadTimetable();
        this.loadCalendar();
        this.loadAnnouncements();
        this.currentView = 'dashboard';
    }

    updateUserRole() {
        const courseRepElements = document.querySelectorAll('.course-rep-only');
        courseRepElements.forEach(el => {
            el.style.display = this.currentStudent.isCourseRep ? 'block' : 'none';
        });
    }

    switchTab(tab) {
        // Hide all tab contents
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.add('hidden');
        });

        // Reset all tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('bg-blue-600', 'text-white');
            btn.classList.add('bg-gray-200', 'text-gray-700', 'hover:bg-gray-300');
        });

        // Show selected tab content and update button
        document.getElementById(`${tab}-view`).classList.remove('hidden');
        document.getElementById(`${tab}-tab`).classList.remove('bg-gray-200', 'text-gray-700', 'hover:bg-gray-300');
        document.getElementById(`${tab}-tab`).classList.add('bg-blue-600', 'text-white');

        // Load data for the tab if needed
        if (tab === 'announcements') {
            this.loadAnnouncements();
        } else if (tab === 'profile') {
            this.loadProfile();
        }
    }

    async loadTimetable() {
        const week = document.getElementById('week-selector').value;
        
        try {
            const timetable = await db.getTimetable(week);
            this.renderTimetable(timetable);
        } catch (error) {
            console.error('Error loading timetable:', error);
            this.showError('Failed to load timetable');
        }
    }

    renderTimetable(timetable) {
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
        let html = '<div class="grid grid-cols-1 md:grid-cols-5 gap-2">';
        
        days.forEach(day => {
            const dayClasses = timetable.filter(cls => cls.day === day);
            html += `
                <div class="bg-gray-50 rounded-lg p-3">
                    <h3 class="font-semibold text-blue-600 text-center mb-2">${day}</h3>
                    ${dayClasses.length > 0 ? dayClasses.map(cls => `
                        <div class="timetable-cell bg-white border-l-4 border-blue-500 p-2 mb-2 rounded shadow-sm">
                            <div class="text-sm font-medium">${cls.subject}</div>
                            <div class="text-xs text-gray-600">${cls.time}</div>
                            <div class="text-xs text-gray-500">${cls.room} • ${cls.instructor}</div>
                        </div>
                    `).join('') : '<p class="text-sm text-gray-500 text-center">No classes</p>'}
                </div>
            `;
        });
        
        html += '</div>';
        document.getElementById('timetable-content').innerHTML = html;
    }

    async loadCalendar() {
        const now = new Date();
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        
        try {
            const events = await db.getCalendarEvents(firstDay, lastDay);
            this.renderCalendar(now.getMonth(), now.getFullYear(), events);
        } catch (error) {
            console.error('Error loading calendar:', error);
            this.showError('Failed to load calendar');
        }
    }

    renderCalendar(month, year, events) {
        // Calendar rendering logic (similar to original but enhanced)
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        
        let html = `
            <div class="text-center font-semibold text-lg mb-4">
                ${firstDay.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </div>
            <div class="grid grid-cols-7 gap-1 mb-2">
                ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => `
                    <div class="text-center text-sm font-medium text-gray-600 py-1">${day}</div>
                `).join('')}
            </div>
            <div class="grid grid-cols-7 gap-1">
        `;
        
        // Add empty cells for days before the first day of month
        for (let i = 0; i < firstDay.getDay(); i++) {
            html += '<div class="h-12"></div>';
        }
        
        // Add days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayEvents = events.filter(event => event.date === dateStr);
            
            html += `
                <div class="calendar-day h-12 border rounded flex flex-col items-center justify-center p-1 text-sm
                    ${dayEvents.length > 0 ? 'bg-blue-50 border-blue-200 cursor-pointer' : 'border-gray-200'}">
                    <span class="font-medium">${day}</span>
                    ${dayEvents.length > 0 ? `
                        <span class="text-xs ${dayEvents[0].type === 'exam' ? 'text-red-600' : 
                            dayEvents[0].type === 'holiday' ? 'text-green-600' : 'text-blue-600'}">
                            ●
                        </span>
                    ` : ''}
                </div>
            `;
        }
        
        html += '</div>';
        
        // Add events list
        const currentEvents = events.sort((a, b) => new Date(a.date) - new Date(b.date));
        if (currentEvents.length > 0) {
            html += `
                <div class="mt-4">
                    <h4 class="font-semibold mb-2">This Month's Events:</h4>
                    ${currentEvents.map(event => `
                        <div class="flex items-center mb-2 p-2 bg-gray-50 rounded">
                            <div class="w-3 h-3 rounded-full mr-2 
                                ${event.type === 'exam' ? 'bg-red-500' : 
                                  event.type === 'holiday' ? 'bg-green-500' : 'bg-blue-500'}"></div>
                            <div>
                                <div class="text-sm font-medium">${event.title}</div>
                                <div class="text-xs text-gray-600">${new Date(event.date).toLocaleDateString()}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }
        
        document.getElementById('calendar-content').innerHTML = html;
    }

    async loadAnnouncements() {
        try {
            const announcements = await db.getAnnouncements(20);
            this.renderAnnouncements(announcements);
        } catch (error) {
            console.error('Error loading announcements:', error);
            this.showError('Failed to load announcements');
        }
    }

    renderAnnouncements(announcements) {
        if (announcements.length === 0) {
            document.getElementById('announcements-content').innerHTML = `
                <div class="text-center py-8 text-gray-500">
                    <i class="fas fa-bullhorn text-4xl mb-4"></i>
                    <p>No announcements yet</p>
                </div>
            `;
            return;
        }

        const html = announcements.map(announcement => `
            <div class="bg-white rounded-lg p-4 mb-3 shadow-sm border-l-4 border-blue-500">
                <div class="flex items-start justify-between mb-2">
                    <div>
                        <h4 class="font-semibold text-gray-800">${announcement.title}</h4>
                        <p class="text-sm text-gray-600">By ${announcement.sender} • ${new Date(announcement.timestamp).toLocaleString()}</p>
                    </div>
                    ${this.currentStudent.isCourseRep && announcement.senderId === this.currentStudent.studentId ? `
                        <button class="text-red-500 hover:text-red-700" onclick="app.deleteAnnouncement(${announcement.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    ` : ''}
                </div>
                <p class="text-gray-700">${announcement.message}</p>
                ${announcement.attachment ? `
                    <div class="mt-2">
                        <a href="${announcement.attachment}" class="text-blue-600 hover:text-blue-800 text-sm" download>
                            <i class="fas fa-paperclip mr-1"></i>Download attachment
                        </a>
                    </div>
                ` : ''}
            </div>
        `).join('');

        document.getElementById('announcements-content').innerHTML = html;
    }

    showAnnouncementForm() {
        document.getElementById('announcement-form').classList.remove('hidden');
    }

    hideAnnouncementForm() {
        document.getElementById('announcement-form').classList.add('hidden');
        document.getElementById('announcement-title').value = '';
        document.getElementById('announcement-message').value = '';
        document.getElementById('announcement-attachment').value = '';
    }

    async sendAnnouncement() {
        const title = document.getElementById('announcement-title').value;
        const message = document.getElementById('announcement-message').value;
        const attachment = document.getElementById('announcement-attachment').files[0];

        if (!title || !message) {
            this.showError('Please fill in all required fields');
            return;
        }

        this.showLoading('Sending announcement...');

        try {
            let attachmentUrl = null;
            if (attachment) {
                // In a real app, you'd upload this to a server
                attachmentUrl = URL.createObjectURL(attachment);
            }

            await db.createAnnouncement({
                title: title,
                message: message,
                sender: this.currentStudent.name,
                senderId: this.currentStudent.studentId,
                attachment: attachmentUrl,
                department: this.currentStudent.department
            });

            this.showSuccess('Announcement sent successfully!');
            this.hideAnnouncementForm();
            this.loadAnnouncements();
        } catch (error) {
            this.showError('Failed to send announcement');
            console.error('Announcement error:', error);
        } finally {
            this.hideLoading();
        }
    }

    async deleteAnnouncement(announcementId) {
        if (confirm('Are you sure you want to delete this announcement?')) {
            try {
                await db.delete('announcements', announcementId);
                this.showSuccess('Announcement deleted');
                this.loadAnnouncements();
            } catch (error) {
                this.showError('Failed to delete announcement');
                console.error('Delete error:', error);
            }
        }
    }

    loadProfile() {
        const html = `
            <div class="bg-white rounded-lg p-6">
                <div class="text-center mb-6">
                    <div class="w-20 h-20 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                        <i class="fas fa-user-graduate text-2xl text-blue-600"></i>
                    </div>
                    <h2 class="text-xl font-bold text-gray-800">${this.currentStudent.name}</h2>
                    <p class="text-gray-600">${this.currentStudent.studentId}</p>
                </div>

                <div class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-600">Email</label>
                        <p class="text-gray-800">${this.currentStudent.email}</p>
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-600">Department</label>
                        <p class="text-gray-800">${this.currentStudent.department}</p>
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-600">Year</label>
                        <p class="text-gray-800">${this.currentStudent.year}</p>
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-600">Role</label>
                        <p class="text-gray-800">${this.currentStudent.isCourseRep ? 'Course Representative' : 'Student'}</p>
                    </div>
                </div>

                <div class="mt-6 pt-4 border-t">
                    <button onclick="app.handleLogout()" class="w-full bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg">
                        <i class="fas fa-sign-out-alt mr-2"></i>Logout
                    </button>
                </div>
            </div>
        `;

        document.getElementById('profile-content').innerHTML = html;
    }

    navigateMonth(direction) {
        // For demo purposes, we'll just reload the current month
        this.loadCalendar();
    }

    updateCurrentDate() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const dateElement = document.getElementById('current-date');
        if (dateElement) {
            dateElement.textContent = now.toLocaleDateString('en-US', options);
        }
    }

    hideAllScreens() {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.add('hidden');
        });
    }

    showLoading(message = 'Loading...') {
        // Create or show loading overlay
        let loadingOverlay = document.getElementById('loading-overlay');
        if (!loadingOverlay) {
            loadingOverlay = document.createElement('div');
            loadingOverlay.id = 'loading-overlay';
            loadingOverlay.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
            loadingOverlay.innerHTML = `
                <div class="bg-white rounded-lg p-6 text-center">
                    <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p class="text-gray-700">${message}</p>
                </div>
            `;
            document.body.appendChild(loadingOverlay);
        } else {
            loadingOverlay.querySelector('p').textContent = message;
            loadingOverlay.classList.remove('hidden');
        }
    }

    hideLoading() {
        const loadingOverlay = document.getElementById('loading-overlay');
        if (loadingOverlay) {
            loadingOverlay.classList.add('hidden');
        }
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
            type === 'error' ? 'bg-red-100 border-l-4 border-red-500 text-red-700' :
            type === 'success' ? 'bg-green-100 border-l-4 border-green-500 text-green-700' :
            'bg-blue-100 border-l-4 border-blue-500 text-blue-700'
        }`;
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="fas ${
                    type === 'error' ? 'fa-exclamation-circle' :
                    type === 'success' ? 'fa-check-circle' :
                    'fa-info-circle'
                } mr-2"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 5000);
    }
}

// Initialize the app when DOM is loaded
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new DepartmentPortalApp();
});
