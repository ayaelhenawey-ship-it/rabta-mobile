# Frontend A — بتاعتك 🟣

## الجزء ده بيشمل:
- **Auth**: Login, Signup, ForgotPassword, ResetPassword, Splash
- **Profile**: Profile, EditProfile, SetupProfile, Settings, Privacy, Bookmarks
- **Jobs**: JobsBoard, JobDetails
- **Employer**: كل صفحات الـ Employer + Freelancer
- **Admin Dashboard**: AdminOverview, AdminUsers, AdminJobs, AdminGroups

## ملاحظات للـ React Native:
- الـ `axiosInstance.ts` — غيّري الـ `baseURL` للـ IP بتاع الباك
- كل مكوّن فيه `className` (Tailwind) → هتتحوّل لـ `StyleSheet` في RN
- الـ `ProtectedRoute` هتتحوّل لـ Stack Navigator مع auth check
