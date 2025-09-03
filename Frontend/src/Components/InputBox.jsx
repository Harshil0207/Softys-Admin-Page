import React from "react";


export default function InputBox({
  label,
  type,
  placeholder,
  icon,
  value,
  onChange,
  className = "",
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      {/* ✅ Responsive Label */}
      <label className="block text-sm sm:text-base font-medium text-gray-700">
        {label}
      </label>

      {/* ✅ Responsive Input Container */}
      <div className="relative">
        {/* ✅ Responsive Icon */}
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          {icon}
        </div>

        {/* ✅ Responsive Input Field */}
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className="w-full pl-10 pr-3 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base placeholder-gray-400 transition-colors"
        />
      </div>
    </div>
  );
}
