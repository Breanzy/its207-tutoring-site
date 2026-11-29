const form = document.getElementById('enquiry-form');
const statusBox = document.getElementById('form-status');

const params = new URLSearchParams(window.location.search);
const enquiryFromUrl = params.get('enquiry');
if (enquiryFromUrl) {
  const select = document.getElementById('enquiry-type');
  if ([...select.options].some(option => option.value === enquiryFromUrl)) {
    select.value = enquiryFromUrl;
  }
}

const rules = [
  { id: 'enquiry-type', message: 'Please choose what you would like to do.' },
  { id: 'name', message: 'Please enter your name.' },
  { id: 'email', message: 'Please enter an email address, for example name@example.com.' },
  { id: 'year-level', message: "Please choose the student's year level." },
  { id: 'subject', message: 'Please choose a subject.' },
  { id: 'campus', message: 'Please choose a centre.' },
  { id: 'consent', message: 'Please tick the box to agree to the privacy notice.' },
];

function showError(field, message) {
  field.setAttribute('aria-invalid', 'true');
  document.getElementById(field.id + '-error').textContent = message;
}

function clearError(field) {
  field.removeAttribute('aria-invalid');
  document.getElementById(field.id + '-error').textContent = '';
}

function validateForm() {
  let firstInvalid = null;
  rules.forEach(rule => {
    const field = document.getElementById(rule.id);
    if (field.checkValidity()) {
      clearError(field);
    } else {
      showError(field, rule.message);
      if (!firstInvalid) firstInvalid = field;
    }
  });
  if (firstInvalid) firstInvalid.focus();
  return firstInvalid === null;
}

form.addEventListener('change', () => {
  rules.forEach(rule => {
    const field = document.getElementById(rule.id);
    if (field.getAttribute('aria-invalid') && field.checkValidity()) clearError(field);
  });
});

function setStatus(type, message) {
  statusBox.className = 'form-status mt-4 rounded-lg p-4 font-semibold ' + type;
  statusBox.textContent = message;
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  setStatus('', '');

  if (!validateForm()) {
    setStatus('problem', 'Some details are missing. Please check the highlighted fields.');
    return;
  }

  if (form.action.includes('YOUR_FORM_ID')) {
    setStatus('problem', 'This form is not connected yet (Formspree form ID missing).');
    return;
  }

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = 'Sending…';

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error('Server responded ' + response.status);
    form.reset();
    setStatus('success', 'Thank you! Your enquiry has been sent. We will reply within one business day.');
  } catch (error) {
    setStatus('problem', 'Sorry, your enquiry could not be sent. Please try again in a few minutes.');
  } finally {
    button.disabled = false;
    button.textContent = 'Send enquiry';
  }
});
