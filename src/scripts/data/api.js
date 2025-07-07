import CONFIG from '../config';

const ENDPOINTS = {
  ENDPOINT: `${CONFIG.BASE_URL}/stories`,
};

export async function getData() {
  const token = localStorage.getItem('accessToken');
  const stories = JSON.parse(localStorage.getItem('stories') || '[]');
  return stories; 
}

