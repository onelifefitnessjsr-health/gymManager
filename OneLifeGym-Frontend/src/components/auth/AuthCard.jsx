// Centred white card shared by the OTP / password-reset pages.
//
// <AuthCard title="Reset your password" subtitle="…">
//   <form>…</form>
//   <AuthCardFooter><p>…links…</p></AuthCardFooter>
// </AuthCard>

export default function AuthCard({ title, subtitle, children }) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-muted overflow-hidden fixed top-0 left-0">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-xl shadow-lg p-8 flex flex-col gap-6">
        <div className="flex flex-col gap-2 text-center">
          <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

// Small centred links under the form ("Remember your password? Sign in").
export function AuthCardFooter({ children }) {
  return <div className="flex flex-col gap-2 text-center text-sm">{children}</div>;
}
