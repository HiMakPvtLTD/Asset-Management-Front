import packageInfo from '../../package.json';

export const environment = {
  appVersion: packageInfo.version,
  production: true,
  // apiUrl: 'http://192.168.1.250:5005/api/'
  //  apiUrl: 'http://192.168.1.203:5000/api/'
  //  apiUrl: 'http://192.168.1.211:5005/api/'
   apiUrl: 'http://117.247.83.157:5005/api/'
};
