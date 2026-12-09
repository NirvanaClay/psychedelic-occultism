import api from '../api/axiosInstance';

const API_URL = 'http://localhost:3001/api/quotes';

export const fetchQuoteById = async (id) => {
  const response = await api.get(`${API_URL}/${id}`);
  return response.data;
};

export const updateQuote = async (id, quoteData) => {
  const response = await api.patch(
    `${API_URL}/${id}`,
    quoteData
  );

  return response.data;
};