export default function CenteredMessage({ className = "", children }) {
  return (
    <div className="w-full overflow-x-hidden relative z-10 px-5 py-4 sm:p-8">
      <div className={`w-full max-w-5xl mx-auto h-[60vh] flex flex-col justify-center items-center ${className}`}>
        {children}
      </div>
    </div>
  );
}
