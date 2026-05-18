const API_URL = 'http://localhost:5001/api/departments';

const form = document.getElementById('department-form');
const formTitle = document.querySelector('.card-header h2');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const departmentIdInput = document.getElementById('department-id');
const nameInput = document.getElementById('name');
const codeInput = document.getElementById('code');
const descriptionInput = document.getElementById('description');
const tbody = document.getElementById('department-tbody');
const noDeptMsg = document.getElementById('no-departments');

const totalDepartmentsEl = document.getElementById('total-departments');

let isEditing = false;

document.addEventListener('DOMContentLoaded', fetchDepartments);

form.addEventListener('submit', handleSubmit);
cancelBtn.addEventListener('click', resetForm);

async function fetchDepartments() {
    try {
        const response = await fetch(API_URL);
        const departments = await response.json();
        renderDepartments(departments);
        updateStats(departments);
    } catch (error) {
        console.error('Error fetching departments:', error);
    }
}

function updateStats(departments) {
    totalDepartmentsEl.textContent = departments.length;
}

function renderDepartments(departments) {
    tbody.innerHTML = '';

    if (departments.length === 0) {
        noDeptMsg.classList.remove('hidden');
        return;
    }

    noDeptMsg.classList.add('hidden');

    departments.forEach(dept => {
        const row = document.createElement('tr');
        const courseCount = dept.courses ? dept.courses.length : 0;
        const facultyCount = dept.faculty ? dept.faculty.length : 0;
        
        row.innerHTML = `
            <td style="font-weight: 700; color: var(--primary)">${escapeHtml(dept.code)}</td>
            <td style="font-weight: 500">${escapeHtml(dept.name)}</td>
            <td><i class="fas fa-book" style="font-size: 0.8rem; color: var(--text-muted)"></i> ${courseCount} Courses</td>
            <td><i class="fas fa-chalkboard-teacher" style="font-size: 0.8rem; color: var(--text-muted)"></i> ${facultyCount} Staff</td>
            <td>
                <button class="btn-icon btn-edit-table" onclick="editDepartment('${dept._id}')" title="Edit"><i class="fas fa-edit"></i></button>
                <button class="btn-icon btn-delete-table" onclick="deleteDepartment('${dept._id}')" title="Delete"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function handleSubmit(e) {
    e.preventDefault();

    const deptData = {
        name: nameInput.value.trim(),
        code: codeInput.value.trim(),
        description: descriptionInput.value.trim()
    };

    try {
        if (isEditing) {
            await fetch(`${API_URL}/${departmentIdInput.value}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(deptData)
            });
        } else {
            await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(deptData)
            });
        }

        resetForm();
        fetchDepartments();
    } catch (error) {
        console.error('Error saving department:', error);
    }
}

async function editDepartment(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const dept = await response.json();

        departmentIdInput.value = dept._id;
        nameInput.value = dept.name;
        codeInput.value = dept.code;
        descriptionInput.value = dept.description || '';

        isEditing = true;
        formTitle.textContent = 'Edit Department Record';
        submitBtn.textContent = 'Update Record';
        cancelBtn.classList.remove('hidden');

        nameInput.focus();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
        console.error('Error fetching department:', error);
    }
}

async function deleteDepartment(id) {
    if (!confirm('Are you sure you want to delete this department? Connection with courses and faculty will be removed.')) {
        return;
    }

    try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        fetchDepartments();
    } catch (error) {
        console.error('Error deleting department:', error);
    }
}

function resetForm() {
    form.reset();
    departmentIdInput.value = '';
    isEditing = false;
    formTitle.textContent = 'Add Department';
    submitBtn.textContent = 'Create Department Record';
    cancelBtn.classList.add('hidden');
}
