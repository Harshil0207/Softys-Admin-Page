import React from "react";
import { motion } from "framer-motion";
import Button from "./Button";

export default function EditLinkModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="bg-white rounded-2xl p-8 shadow-2xl w-full max-w-md relative"
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Edit Links</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl font-bold"
          >
            ✕
          </button>
        </div>
        <input
          type="url"
          placeholder="Enter URL for renewed link"
          className="w-full border rounded-2xl px-4 py-3 text-gray-700 focus:ring-2 focus:ring-blue-400 shadow-md mb-4"
        />
        <Button text="Submit" />
      </motion.div>
    </div>
  );
}
