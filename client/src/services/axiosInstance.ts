import axios from 'axios';
import { Platform } from 'react-native';

export const axiosInstance = axios.create({
    baseURL: 'http://192.168.1.10:5000/api',
    headers: {
        'Content-Type': 'application/json',
        'x-device-type': Platform.OS === 'ios' || Platform.OS === 'android' ? 'mobile' : 'web'
    }
});
