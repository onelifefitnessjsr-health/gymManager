import { useId } from 'react';
// Round profile preview with a "Change Profile Image" file input under it.
const BLANK_GIF = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==";

export default function ProfileImagePicker({ previewUrl, name, error, disabled, onChange, inputRef }) {
  const id = useId();
  return (
    <div className="flex flex-col items-center gap-4 mb-4">
      <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-gray-200 shadow-md bg-gray-100">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={`${name}'s profile`}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = BLANK_GIF;
              e.target.className = "w-full h-full object-contain bg-gray-100";
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl text-gray-400">
            <span role="img" aria-label="User">👤</span>
          </div>
        )}
      </div>

      <label htmlFor={id} className="block text-sm font-medium text-gray-700">Change profile photo</label>
      <input
        type="file"
        id={id}
        ref={inputRef}
        name="image"
        accept="image/*"
        onChange={onChange}
        className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition duration-150 ease-in-out cursor-pointer"
        disabled={disabled}
      />
      {error && (
        <div role="alert" className="text-red-600 text-sm mt-1">{error}</div>
      )}
    </div>
  );
}
