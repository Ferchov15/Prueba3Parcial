import axios from "axios";

const isCapacitor = !!(window as any).Capacitor;

const isDevBrowser =
  !isCapacitor &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const baseURL = isDevBrowser ? '/api' : 'http://puce.estudioika.com/api';

const axiosClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default axiosClient;