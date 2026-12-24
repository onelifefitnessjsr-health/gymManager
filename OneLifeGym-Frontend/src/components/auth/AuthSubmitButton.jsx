// Full-width submit button that shows a spinner while `loading`.
// colorClassName lets each auth page style its submit button.

export default function AuthSubmitButton({ loading, colorClassName = "bg-black hover:bg-gray-900", children }) {
  return (
    <button
      type="submit"
      className={`w-full ${colorClassName} text-white py-2 rounded-md font-semibold transition flex items-center justify-center cursor-pointer`}
      disabled={loading}
    >
      {loading ? (
        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
      ) : (
        children
      )}
    </button>
  );
}
