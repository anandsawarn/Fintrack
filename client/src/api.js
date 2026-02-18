const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const apiRequest = async ({ path, method = "GET", body, token }) => {
  const res = await fetch(`${apiUrl}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data.message || "Request failed";
    throw new Error(message);
  }
  return data;
};

export const uploadReceipt = async ({ expenseId, file, token }) => {
  const formData = new FormData();
  formData.append("receipt", file);

  const res = await fetch(`${apiUrl}/expenses/${expenseId}/receipt`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data.message || "Upload failed";
    throw new Error(message);
  }
  return data;
};
