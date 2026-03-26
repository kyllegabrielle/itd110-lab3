const API_URL = 'http://localhost:5001/api/faculty';
const COURSES_API_URL = 'http://localhost:5001/api/courses';
const DEPARTMENTS_API_URL = 'http://localhost:5001/api/departments';

const form = document.getElementById('faculty-form');
const formTitle = document.querySelector('.card-header h2');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const facultyIdInput = document.getElementById('faculty-id');
const nameInput = document.getElementById('name');
const addressInput = document.getElementById('address');
const departmentSelect = document.getElementById('department');
const coursesSelect = document.getElementById('courses');
const tbody = document.getElementById('faculty-tbody');
const noFacultyMsg = document.getElementById('no-faculty');

const totalFacultyEl = document.getElementById('total-faculty');
const activeTeachersEl = document.getElementById('active-teachers');

let isEditing = false;
let allCourses = [];
let allDepartments = [];

document.addEventListener('DOMContentLoaded', async () => {
    await fetchDepartments();
    await fetchCoursesForSelect();
    await fetchFaculties();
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

async function fetchCoursesForSelect() {
    try {
        const response = await fetch(COURSES_API_URL);
        allCourses = await response.json();
        populateCourseSelect();
    } catch (error) {
        console.error('Error fetching courses:', error);
    }
}

function populateCourseSelect(selectedIds = []) {
    coursesSelect.innerHTML = '';
    allCourses.forEach(course => {
        const option = document.createElement('option');
        option.value = course._id;
        option.textContent = `${course.courseCode} - ${course.courseName}`;
        if (selectedIds.includes(course._id)) {
            option.selected = true;
        }
        coursesSelect.appendChild(option);
    });
}

function getSelectedCourses() {
    const selected = [];
    for (const option of coursesSelect.options) {
        if (option.selected) {
            selected.push(option.value);
        }
    }
    return selected;
}

async function fetchFaculties() {
    try {
        const response = await fetch(API_URL);
        const faculties = await response.json();
        renderFaculties(faculties);
        updateStats(faculties);
    } catch (error) {
        console.error('Error fetching faculty:', error);
    }
}

function updateStats(faculties) {
    totalFacultyEl.textContent = faculties.length;
    const withCourses = faculties.filter(f => f.courses && f.courses.length > 0).length;
    activeTeachersEl.textContent = withCourses;
}

function renderFaculties(faculties) {
    tbody.innerHTML = '';

    if (faculties.length === 0) {
        noFacultyMsg.classList.remove('hidden');
        return;
    }

    noFacultyMsg.classList.add('hidden');

    faculties.forEach(faculty => {
        const row = document.createElement('tr');
        const courseBadges = faculty.courses && faculty.courses.length > 0
            ? faculty.courses.map(c => `<span class="badge">${escapeHtml(c.courseCode)}</span>`).join(' ')
            : '<span class="text-muted" style="font-size: 0.8rem">No courses</span>';
        
        const deptName = faculty.departmentNode 
            ? `<span style="font-weight: 500">${escapeHtml(faculty.departmentNode.code)}</span>`
            : (faculty.department ? escapeHtml(faculty.department) : '-');

        row.innerHTML = `
            <td style="font-weight: 600">${escapeHtml(faculty.name)}</td>
            <td>${deptName}</td>
            <td>${escapeHtml(faculty.address)}</td>
            <td>${courseBadges}</td>
            <td>
                <button class="btn-icon btn-edit-table" onclick="editFaculty('${faculty._id}')" title="Edit"><i class="fas fa-edit"></i></button>
                <button class="btn-icon btn-delete-table" onclick="deleteFaculty('${faculty._id}')" title="Delete"><i class="fas fa-trash"></i></button>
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

    const facultyData = {
        name: nameInput.value.trim(),
        address: addressInput.value.trim(),
        departmentId: departmentSelect.value,
        courses: getSelectedCourses()
    };

    try {
        if (isEditing) {
            await fetch(`${API_URL}/${facultyIdInput.value}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(facultyData)
            });
        } else {
            await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(facultyData)
            });
        }

        resetForm();
        fetchFaculties();
    } catch (error) {
        console.error('Error saving faculty:', error);
    }
}

async function editFaculty(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const faculty = await response.json();

        facultyIdInput.value = faculty._id;
        nameInput.value = faculty.name;
        addressInput.value = faculty.address;
        
        populateDepartmentSelect(faculty.departmentNode ? faculty.departmentNode._id : '');

        const courseIds = faculty.courses ? faculty.courses.map(c => c._id) : [];
        populateCourseSelect(courseIds);

        isEditing = true;
        formTitle.textContent = 'Edit Faculty Record';
        submitBtn.textContent = 'Update Record';
        cancelBtn.classList.remove('hidden');

        nameInput.focus();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
        console.error('Error fetching faculty:', error);
    }
}

async function deleteFaculty(id) {
    if (!confirm('Are you sure you want to delete this faculty member?')) {
        return;
    }

    try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        fetchFaculties();
    } catch (error) {
        console.error('Error deleting faculty:', error);
    }
}

function resetForm() {
    form.reset();
    facultyIdInput.value = '';
    isEditing = false;
    formTitle.textContent = 'Add Faculty Member';
    submitBtn.textContent = 'Save Faculty Record';
    cancelBtn.classList.add('hidden');
    populateCourseSelect([]);
    populateDepartmentSelect('');
}
