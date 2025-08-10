// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';
let authToken = localStorage.getItem('authToken');

// Check authentication
if (!authToken) {
    window.location.href = 'login.html';
}

// Appointment Management Functions
class AppointmentManager {
    constructor() {
        this.appointments = [];
        this.init();
    }

    init() {
        this.loadAppointments();
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.getElementById('addAppointmentForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addAppointment();
        });
    }

    async loadAppointments() {
        try {
            const response = await fetch(`${API_BASE_URL}/appointments`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });

            if (response.ok) {
                this.appointments = await response.json();
                this.renderAppointments();
                this.renderAppointmentCalendar();
            } else {
                throw new Error('Failed to load appointments');
            }
        } catch (error) {
            console.error('Error loading appointments:', error);
            this.showNotification('Failed to load appointments', 'error');
        }
    }

    renderAppointments() {
        const container = document.getElementById('appointmentList');
        container.innerHTML = '';

        if (this.appointments.length === 0) {
            container.innerHTML = '<p>No appointments found. Schedule your first appointment!</p>';
            return;
        }

        this.appointments.forEach(appointment => {
            const appointmentCard = this.createAppointmentCard(appointment);
            container.appendChild(appointmentCard);
        });
    }

    createAppointmentCard(appointment) {
        const card = document.createElement('div');
        card.className = 'appointment-card';
        card.innerHTML = `
            <div class="appointment-header">
                <h3>${appointment.doctorName}</h3>
                <div class="appointment-actions">
                    <button onclick="appointmentManager.editAppointment('${appointment._id}')" class="btn btn-sm">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="appointmentManager.deleteAppointment('${appointment._id}')" class="btn btn-sm btn-danger">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="appointment-details">
                <p><strong>Specialty:</strong> ${appointment.specialty}</p>
                <p><strong>Date:</strong> ${new Date(appointment.date).toLocaleDateString()}</p>
                <p><strong>Time:</strong> ${appointment.time}</p>
                <p><strong>Location:</strong> ${appointment.location}</p>
                <p><strong>Reason:</strong> ${appointment.reason}</p>
            </div>
        `;
        return card;
    }

    async addAppointment() {
        const form = document.getElementById('addAppointmentForm');
        const formData = new FormData(form);
        const appointmentData = Object.fromEntries(formData);

        try {
            const response = await fetch(`${API_BASE_URL}/appointments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(appointmentData)
            });

            if (response.ok) {
                const newAppointment = await response.json();
                this.appointments.unshift(newAppointment);
                this.renderAppointments();
                this.closeAddAppointmentModal();
                form.reset();
                this.showNotification('Appointment scheduled successfully', 'success');
            } else {
                throw new Error('Failed to schedule appointment');
            }
        } catch (error) {
            console.error('Error adding appointment:', error);
            this.showNotification('Failed to schedule appointment', 'error');
        }
    }

    async editAppointment(id) {
        const appointment = this.appointments.find(a => a._id === id);
        if (!appointment) return;

        // Populate form with existing data
        document.getElementById('doctorName').value = appointment.doctorName;
        document.getElementById('specialty').value = appointment.specialty;
        document.getElementById('date').value = appointment.date;
        document.getElementById('time').value = appointment.time;
        document.getElementById('location').value = appointment.location;
        document.getElementById('reason').value = appointment.reason;

        // Change form to edit mode
        const form = document.getElementById('addAppointmentForm');
        form.onsubmit = async (e) => {
            e.preventDefault();
            await this.updateAppointment(id);
        };

        document.querySelector('#addAppointmentModal h2').textContent = 'Edit Appointment';
        this.openAddAppointmentModal();
    }

    async updateAppointment(id) {
        const form = document.getElementById('addAppointmentForm');
        const formData = new FormData(form);
        const appointmentData = Object.fromEntries(formData);

        try {
            const response = await fetch(`${API_BASE_URL}/appointments/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(appointmentData)
            });

            if (response.ok) {
                const updatedAppointment = await response.json();
                const index = this.appointments.findIndex(a => a._id === id);
                this.appointments[index] = updatedAppointment;
                this.renderAppointments();
                this.closeAddAppointmentModal();
                this.showNotification('Appointment updated successfully', 'success');
            } else {
                throw new Error('Failed to update appointment');
            }
        } catch (error) {
            console.error('Error updating appointment:', error);
            this.showNotification('Failed to update appointment', 'error');
        }
    }

    async deleteAppointment(id) {
        if (!confirm('Are you sure you want to delete this appointment?')) return;

        try {
            const response = await fetch(`${API_BASE_URL}/appointments/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });

            if (response.ok) {
                this.appointments = this.appointments.filter(a => a._id !== id);
                this.renderAppointments();
                this.showNotification('Appointment deleted successfully', 'success');
            } else {
                throw new Error('Failed to delete appointment');
            }
        } catch (error) {
            console.error('Error deleting appointment:', error);
            this.showNotification('Failed to delete appointment', 'error');
        }
    }

    renderAppointmentCalendar() {
        const container = document.getElementById('appointmentCalendar');
        container.innerHTML = '';

        // Simple calendar implementation
        const today = new Date();
        const calendar = document.createElement('div');
        calendar.className = 'appointment-calendar';
        calendar.innerHTML = `
            <h3>Appointment Calendar</h3>
            <div class="calendar-grid">
                ${this.generateCalendarHTML()}
            </div>
        `;
        container.appendChild(calendar);
    }

    generateCalendarHTML() {
        const today = new Date();
        const month = today.getMonth();
        const year = today.getFullYear();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();

        let calendarHTML = '<div class="calendar-header">';
        calendarHTML += `<h4>${new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h4>`;
        calendarHTML += '</div>';

        calendarHTML += '<div class="calendar-grid">';
        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(year, month, i);
            const appointmentsOnDate = this.appointments.filter(a => new Date(a.date).toDateString() === date.toDateString());
            calendarHTML += `
                <div class="calendar-day ${appointmentsOnDate.length > 0 ? 'has-appointments' : ''}">
                    <div class="date">${i}</div>
                    ${appointmentsOnDate.length > 0 ? `<div class="appointment-count">${appointmentsOnDate.length}</div>` : ''}
                </div>
            `;
        }
        calendarHTML += '</div>';
        return calendarHTML;
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }

    openAddAppointmentModal() {
        document.getElementById('addAppointmentModal').style.display = 'block';
    }

    closeAddAppointmentModal() {
        document.getElementById('addAppointmentModal').style.display = 'none';
    }

    closeAddMedicationModal() {
        document.getElementById('addMedicationModal').style.display = 'none';
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }
}

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

// Initialize Appointment Manager
const appointmentManager = new AppointmentManager();

