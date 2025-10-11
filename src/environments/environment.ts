// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  firebase: {
    apiKey: "AIzaSyASh_mUz8-M0indd6_qOfKHU4Xy88K_gG0",
    authDomain: "tinderapp-92cda.firebaseapp.com",
    projectId: "tinderapp-92cda",
    storageBucket: "tinderapp-92cda.firebasestorage.app",
    messagingSenderId: "1019388181681",
    appId: "1:1019388181681:web:70c6372924113382243690"
  },
  // Supabase configuration
  supabase: {
    url: 'https://fqyytwzjytfgbefayvou.supabase.co',
    // NOTE: This is the anon public key provided by the user. Consider using environment variables for production builds.
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZxeXl0d3pqeXRmZ2JlZmF5dm91Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAxNDI3MDcsImV4cCI6MjA3NTcxODcwN30.zWdfCHBtLF9qDPUQZN4QdRdoC6PC-JzsX9OfcLNaObU'
  }
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
