// Client-side validation mirrors the MongoDB schema rules on the server.

const required = (label) => (v) => (String(v ?? '').trim() ? '' : `${label} is required.`)
const pattern = (re, msg) => (v) => (!String(v ?? '').trim() || re.test(String(v).trim()) ? '' : msg)

const rules = {
  student: {
    name: [required('Name')],
    studentId: [required('Student ID'), pattern(/^\d{1,10}$/, 'Student ID must be 1-10 digits.')],
    phone: [
      required('Phone'),
      pattern(/^(?=(?:\D*\d){7,15}\D*$)[0-9()+\-.\s]+$/, 'Enter a valid phone number (e.g. 555-1234).'),
    ],
    zip: [required('ZIP code'), pattern(/^\d{5}(-\d{4})?$/, 'ZIP code must be 5 digits (or ZIP+4).')],
  },
  course: {
    courseId: [
      required('Class ID'),
      pattern(/^[A-Za-z0-9][A-Za-z0-9 -]{1,19}$/, 'Use letters, digits and spaces (e.g. CIS 3339).'),
    ],
    name: [required('Class name')],
  },
}

/** Returns { field: message } for every invalid field (empty object = valid). */
export function validate(kind, values) {
  const errors = {}
  for (const [field, checks] of Object.entries(rules[kind])) {
    for (const check of checks) {
      const message = check(values[field])
      if (message) {
        errors[field] = message
        break
      }
    }
  }
  return errors
}
