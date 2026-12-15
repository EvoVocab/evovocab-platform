import { LoginForm } from '@/features/auth/components/login-form';

function Login() {
  return (
    <div className="col-span-4 flex flex-col items-center gap-8 py-8 sm:col-start-2 lg:col-span-6 lg:col-start-4 lg:pt-24 lg:pb-12">
      <LoginForm
        // Tính năng đang phát triển
        // onGoogleLogin={() => {
        //   console.log('Google login clicked');
        // }}
        onSubmitForm={(form, data) => {
          console.log('Form submitted with data:', data);
        }}
      />
    </div>
  );
}

export default Login;
