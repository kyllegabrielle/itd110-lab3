const API_URL = 'http://localhost:5001/api/courses';
const DEPARTMENTS_API_URL = 'http://localhost:5001/api/departments';

const form = document.getElementById('course-form');
const formTitle = document.querySelector('.card-header h2');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const courseIdInput = document.getElementById('course-id');
const courseCodeInput = document.getElementById('course-code');
const courseNameInput = document.getElementById('course-name');
const departmentSelect = document.getElementById('department');
const descriptionInput = document.getElementById('description');
const creditsInput = document.getElementById('credits');
const tbody = document.getElementById('course-tbody');
const noCoursesMsg = document.getElementById('no-courses');

const totalCoursesEl = document.getElementById('total-courses');
const totalCreditsEl = document.getElementById('total-credits');

let isEditing = false;
let allDepartments = [];

document.addEventListener('DOMContentLoaded', async () => {
    await fetchDepartments();
    await fetchCourses();
});

form.addEventListener('submit', handleSubmit);
cancelBtn.addEventListener('click', resetForm);

async function fetchDepartments() {
    try {
        const response = await fetch(DEPARTMENTS_API_URL);
        allDepartments = await response.json();
        populateDepartmentSelect();
    } catch (error) {
        console.error('Error fetching departments:', error);
    }
}

function populateDepartmentSelect(selectedId = '') {
    departmentSelect.innerHTML = '<option value="">Select Department</option>';
    allDepartments.forEach(dept => {
        const option = document.createElement('option');
        option.value = dept._id;
        option.textContent = `${dept.code} - ${dept.name}`;
        if (selectedId === dept._id) {
            option.selected = true;
        }
        departmentSelect.appendChild(option);
    });
}

async function fetchCourses() {
    try {
        const response = await fetch(API_URL);
        const courses = await response.json();
        renderCourses(courses);
        updateStats(courses);
    } catch (error) {
        console.error('Error fetching courses:', error);
    }
}

function updateStats(courses) {
    totalCoursesEl.textContent = courses.length;
    let credits = 0;
    courses.forEach(c => {
        if (c.credits) credits += c.credits;
    });
    totalCreditsEl.textContent = credits;
}

function renderCourses(courses) {
    tbody.innerHTML = '';

    if (courses.length === 0) {
        noCoursesMsg.classList.remove('hidden');
        return;
    }

    noCoursesMsg.classList.add('hidden');

    courses.forEach(course => {
        const row = document.createElement('tr');
        const studentCount = course.students ? course.students.length : 0;
        const facultyNames = course.faculty && course.faculty.length > 0
            ? course.faculty.map(f => escapeHtml(f.name)).join(', ')
            : '-';
        const deptName = course.departmentNode 
            ? `<span style="font-weight: 500">${escapeHtml(course.departmentNode.code)}</span>`
            : '-';

        row.innerHTML = `
            <td style="font-weight: 600; color: var(--primary)">${escapeHtml(course.courseCode)}</td>
            <td>${escapeHtml(course.courseName)}</td>
            <td>${deptName}</td>
            <td><span class="badge" style="background-color: #f1f5f9">${course.credits ?? '-'}</span></td>
            <td><i class="fas fa-users" style="font-size: 0.8rem; color: #94a3b8"></i> ${studentCount}</td>
            <td>${facultyNames}</td>
            <td>
                <button class="btn-icon btn-edit-table" onclick="editCourse('${course._id}')" title="Edit"><i class="fas fa-edit"></i></button>
                <button class="btn-icon btn-delete-table" onclick="deleteCourse('${course._id}')" title="Delete"><i class="fas fa-trash"></i></button>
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

    const courseData = {
        courseCode: courseCodeInput.value.trim(),
        courseName: courseNameInput.value.trim(),
        departmentId: departmentSelect.value,
        description: descriptionInput.value.trim(),
        credits: creditsInput.value ? Number(creditsInput.value) : null
    };

    try {
        if (isEditing) {
            await fetch(`${API_URL}/${courseIdInput.value}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(courseData)
            });
        } else {
            await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(courseData)
            });
        }

        resetForm();
        fetchCourses();
    } catch (error) {
        console.error('Error saving course:', error);
    }
}

async function editCourse(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const course = await response.json();

        courseIdInput.value = course._id;
        courseCodeInput.value = course.courseCode;
        courseNameInput.value = course.courseName;
        populateDepartmentSelect(course.departmentNode ? course.departmentNode._id : '');
        descriptionInput.value = course.description || '';
        creditsInput.value = course.credits ?? '';

        isEditing = true;
        formTitle.textContent = 'Edit Course Record';
        submitBtn.textContent = 'Update Record';
        cancelBtn.classList.remove('hidden');

        courseCodeInput.focus();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
        console.error('Error fetching course:', error);
    }
}

async function deleteCourse(id) {
    if (!confirm('Are you sure you want to delete this course?')) {
        return;
    }

    try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        fetchCourses();
    } catch (error) {
        console.error('Error deleting course:', error);
    }
}

function resetForm() {
    form.reset();
    courseIdInput.value = '';
    isEditing = false;
    formTitle.textContent = 'Add New Course';
    submitBtn.textContent = 'Create Course Record';
    cancelBtn.classList.add('hidden');
    populateDepartmentSelect('');
}
