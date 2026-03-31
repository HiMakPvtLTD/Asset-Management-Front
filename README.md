Frontend samples (Angular) - snippets

This folder contains sample source files (services, components) to paste into an Angular 19 project.
To create a real Angular app:
1. Install Angular CLI: npm i -g @angular/cli
2. ng new pos-frontend --routing
3. Copy files from frontend/samples into src/app/ and install required packages:
   npm install socket.io-client ngx-toastr jwt-decode

The sample files include:
- auth.service.ts
- order.service.ts
- socket.service.ts
- waiter components and cashier components skeletons
