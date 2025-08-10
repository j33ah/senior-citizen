// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';
let authToken = localStorage.getItem('authToken');

// Check authentication
if (!authToken) {
    window.location.href = 'login.html';
}

// Medication Management Functions
class MedicationManager {
    constructor() {
        this.medications = [];
        this.init();
    }

    init() {
        this.loadMedications();
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.getElementById('addMedicationForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addMedication();
        });
    }

    async loadMedications() {
        try {
            const response = await fetch(`${API_BASE_URL}/medications`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });

            if (response.ok) {
                this.medications = await response.json();
                this.renderMedications();
                this.renderMedicationCalendar();
            } else {
                throw new Error('Failed to load medications');
            }
        } catch (error) {
            console.error('Error loading medications:', error);
            this.showNotification('Failed to load medications', 'error');
        }
    }

    renderMedications() {
        const container = document.getElementById('medicationList');
        container.innerHTML = '';

        if (this.medications.length === 0) {
            container.innerHTML = '<p>No medications found. Add your first medication!</p>';
            return;
        }

        this.medications.forEach(medication => {
            const medicationCard = this.createMedicationCard(medication);
            container.appendChild(medicationCard);
        });
    }

    createMedicationCard(medication) {
        const card = document.createElement('div');
        card.className = 'medication-card';
        card.innerHTML = `
            <div class="medication-header">
                <h3>${medication.name}</h3>
                <div class="medication-actions">
                    <button onclick="medicationManager.editMedication('${medication._id}')" class="btn btn-sm">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="medicationManager.deleteMedication('${medication._id}')" class="btn btn-sm btn-danger">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="medication-details">
                <p><strong>Dosage:</strong> ${medication.dosage}</p>
                <p><strong>Frequency:</strong> ${medication.frequency}</p>
                <p><strong>Time:</strong> ${medication.time}</p>
                <p><strong>Start Date:</strong> ${new Date(medication.startDate).toLocaleDateString()}</p>
                ${medication.endDate ? `<p><strong>End Date:</strong> ${new Date(medication.endDate).toLocaleDateString()}</p>` : ''}
                ${medication.notes ? `<p><strong>Notes:</strong> ${medication.notes}</p>` : ''}
            </div>
        `;
        return card;
    }

    async addMedication() {
        const form = document.getElementById('addMedicationForm');
        const formData = new FormData(form);
        const medicationData = Object.fromEntries(formData);

        try {
            const response = await fetch(`${API_BASE_URL}/medications`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(medicationData)
            });

            if (response.ok) {
                const newMedication = await response.json();
                this.medications.unshift(newMedication);
                this.renderMedications();
                this.closeAddMedicationModal();
                form.reset();
                this.showNotification('Medication added successfully', 'success');
            } else {
                throw new Error('Failed to add medication');
            }
        } catch (error) {
            console.error('Error adding medication:', error);
            this.showNotification('Failed to add medication', 'error');
        }
    }

    async editMedication(id) {
        const medication = this.medications.find(m => m._id === id);
        if (!medication) return;

        // Populate form with existing data
        document.getElementById('medicationName').value = medication.name;
        document.getElementById('dosage').value = medication.dosage;
        document.getElementById('frequency').value = medication.frequency;
        document.getElementById('time').value = medication.time;
        document.getElementById('startDate').value = medication.startDate;
        document.getElementById('endDate').value = medication.endDate || '';
        document.getElementById('notes').value = medication.notes || '';

        // Change form to edit mode
        const form = document.getElementById('addMedicationForm');
        form.onsubmit = async (e) => {
            e.preventDefault();
            await this.updateMedication(id);
        };

        document.querySelector('#addMedicationModal h2').textContent = 'Edit Medication';
        this.openAddMedicationModal();
    }

    async updateMedication(id) {
        const form = document.getElementById('addMedicationForm');
        const formData = new FormData(form);
        const medicationData = Object.fromEntries(formData);

        try {
            const response = await fetch(`${API_BASE_URL}/medications/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(medicationData)
            });

            if (response.ok) {
                const updatedMedication = await response.json();
                const index = this.medications.findIndex(m => m._id === id);
                this.medications[index] = updatedMedication;
                this.renderMedications();
                this.closeAddMedicationModal();
                this.showNotification('Medication updated successfully', 'success');
            } else {
                throw new Error('Failed to update medication');
            }
        } catch (error) {
            console.error('Error updating medication:', error);
            this.showNotification('Failed to update medication', 'error');
        }
    }

    async deleteMedication(id) {
        if (!confirm('Are you sure you want to delete this medication?')) return;

        try {
            const response = await fetch(`${API_BASE_URL}/medications/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });

            if (response.ok) {
                this.medications = this.medications.filter(m => m._id !== id);
                this.renderMedications();
                this.showNotification('Medication deleted successfully', 'success');
            } else {
                throw new Error('Failed to delete medication');
            }
        } catch (error) {
            console.error('Error deleting medication:', 
