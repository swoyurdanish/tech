import emailjs from '@emailjs/browser'

// Setup: emailjs.com -> Add Service -> Create Template
// Template variables: {{to_name}} {{to_email}} {{course_title}} {{download_link}} {{from_name}}
const SERVICE_ID  = 'YOUR_SERVICE_ID'
const TEMPLATE_ID = 'YOUR_TEMPLATE_ID'
const PUBLIC_KEY  = 'YOUR_PUBLIC_KEY'

export const sendApprovalEmail = async ({ toEmail, toName, courseTitle, downloadLink }) => {
  try {
    const res = await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
      to_name: toName, to_email: toEmail,
      course_title: courseTitle, download_link: downloadLink,
      from_name: 'TechElite Academy',
    }, PUBLIC_KEY)
    return { success: true, res }
  } catch (err) {
    console.error('[EmailJS]', err)
    return { success: false, err }
  }
}
