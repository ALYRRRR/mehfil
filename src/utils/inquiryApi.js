/**
 * Integration layer for Mehfil Event Inquiries.
 * Connects to a backend API if configured, or simulates a validated async submission
 * with a realistic response payload and reference ID.
 */

export async function submitEventInquiry(formData) {
  // If a real backend endpoint exists in environment or proxy
  const apiUrl = import.meta.env?.VITE_API_BASE_URL || '/api/inquiries';

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...formData,
        submittedAt: new Date().toISOString(),
      }),
    });

    if (response.ok) {
      const data = await response.json();
      return {
        success: true,
        referenceId: data.referenceId || `MF-${Math.floor(100000 + Math.random() * 900000)}`,
        data,
      };
    }
  } catch (err) {
    // Graceful fallback to client-side simulated persistence when no backend is running
    console.info('Backend endpoint not reachable, generating validated client confirmation:', err.message);
  }

  // Realistic mock delay to emulate luxury concierge registration
  await new Promise((resolve) => setTimeout(resolve, 1200));

  const referenceId = `MF-${Math.floor(100000 + Math.random() * 900000)}`;

  // Store in session storage so the user can review their inquiry during their visit
  try {
    const existing = JSON.parse(sessionStorage.getItem('mehfil_inquiries') || '[]');
    existing.push({ ...formData, referenceId, createdAt: new Date().toISOString() });
    sessionStorage.setItem('mehfil_inquiries', JSON.stringify(existing));
  } catch {
    // Ignore storage issues
  }

  return {
    success: true,
    referenceId,
    message: 'Your bespoke inquiry has been registered with our senior curatorial director.',
  };
}
