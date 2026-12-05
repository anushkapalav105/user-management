const API_URL = '/api/users';

const form = document.getElementById('user-form');
const idInput = document.getElementById('user-id');
const fields = {
  name: document.getElementById('name'),
  email: document.getElementById('email'),
  phone: document.getElementById('phone'),
};
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const formTitle = document.getElementById('form-title');
const rows = document.getElementById('user-rows');
const emptyMsg = document.getElementById('empty');
const countEl = document.getElementById('count');
const toast = document.getElementById('toast');

let users = [];
let toastTimer;

/*Validation */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9]{10}$/;

function validate(values) {
  const errors = {};
  if (!values.name) errors.name = 'Name is required';
  else if (values.name.length < 2 || values.name.length > 100) errors.name = 'Name must be 2 to 100 characters';

  if (!values.email) errors.email = 'Email is required';
  else if (!EMAIL_RE.test(values.email)) errors.email = 'Enter a valid email address';

  if (!values.phone) errors.phone = 'Phone number is required';
  else if (!PHONE_RE.test(values.phone)) errors.phone = 'Phone number must be 10 to 13 digits';

  return errors;
}

function showErrors(errors) {
  Object.keys(fields).forEach((key) => {
    const msg = errors[key] || '';
    document.getElementById(key + '-error').textContent = msg;
    fields[key].closest('.field').classList.toggle('invalid', Boolean(msg));
    fields[key].setAttribute('aria-invalid', msg ? 'true' : 'false');
  });
}

function currentValues() {
  return {
    name: fields.name.value.trim(),
    email: fields.email.value.trim(),
    phone: fields.phone.value.trim(),
  };
}

/*  API helpers  */

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 204) return null;

  let data = null;
  try { data = await res.json(); } catch (e) { /* no body */ }

  if (!res.ok) {
    const err = new Error((data && data.message) || 'Something went wrong. Try again.');
    err.fieldErrors = (data && data.errors) || {};
    throw err;
  }
  return data;
}

/*  UI  */

function showToast(message, isError = false) {
  toast.textContent = message;
  toast.classList.toggle('error', isError);
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3500);
}

function cell(text, className) {
  const td = document.createElement('td');
  td.textContent = text; 
  if (className) td.className = className;
  return td;
}

function render() {
  rows.replaceChildren();
  users.forEach((user) => {
    const tr = document.createElement('tr');
    if (String(user.id) === idInput.value) tr.classList.add('editing');

    tr.append(cell(user.name, 'wrap'), cell(user.email, 'wrap'), cell(user.phone));

    const actions = document.createElement('td');
    actions.className = 'row-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn small';
    editBtn.textContent = 'Edit';
    editBtn.setAttribute('aria-label', 'Edit ' + user.name);
    editBtn.addEventListener('click', () => startEdit(user));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn small danger';
    delBtn.textContent = 'Delete';
    delBtn.setAttribute('aria-label', 'Delete ' + user.name);
    delBtn.addEventListener('click', () => removeUser(user));

    actions.append(editBtn, delBtn);
    tr.append(actions);
    rows.append(tr);
  });

  emptyMsg.hidden = users.length > 0;
  countEl.textContent = users.length === 1 ? '1 user' : users.length + ' users';
}

function startEdit(user) {
  idInput.value = user.id;
  fields.name.value = user.name;
  fields.email.value = user.email;
  fields.phone.value = user.phone;
  formTitle.textContent = 'Edit user';
  submitBtn.textContent = 'Update user';
  cancelBtn.hidden = false;
  showErrors({});
  render();
  fields.name.focus();
}

function resetForm() {
  form.reset();
  idInput.value = '';
  formTitle.textContent = 'Add user';
  submitBtn.textContent = 'Add user';
  cancelBtn.hidden = true;
  showErrors({});
  render();
}

/*  Actions  */

async function loadUsers() {
  try {
    users = await request(API_URL);
    render();
  } catch (err) {
    showToast('Could not load users. Is the server running?', true);
  }
}

async function removeUser(user) {
  if (!window.confirm('Delete ' + user.name + '? This cannot be undone.')) return;
  try {
    await request(API_URL + '/' + user.id, { method: 'DELETE' });
    if (String(user.id) === idInput.value) resetForm();
    showToast('User deleted');
    await loadUsers();
  } catch (err) {
    showToast(err.message, true);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const values = currentValues();
  const errors = validate(values);
  showErrors(errors);
  if (Object.keys(errors).length > 0) {
    const firstInvalid = Object.keys(fields).find((k) => errors[k]);
    fields[firstInvalid].focus();
    return;
  }

  const isEdit = Boolean(idInput.value);
  submitBtn.disabled = true;
  try {
    await request(isEdit ? API_URL + '/' + idInput.value : API_URL, {
      method: isEdit ? 'PUT' : 'POST',
      body: JSON.stringify(values),
    });
    showToast(isEdit ? 'User updated' : 'User added');
    resetForm();
    await loadUsers();
  } catch (err) {
    showErrors(err.fieldErrors || {});
    showToast(err.message, true);
  } finally {
    submitBtn.disabled = false;
  }
});

cancelBtn.addEventListener('click', resetForm);

Object.keys(fields).forEach((key) => {
  fields[key].addEventListener('input', () => {
    document.getElementById(key + '-error').textContent = '';
    fields[key].closest('.field').classList.remove('invalid');
  });
});

loadUsers();
