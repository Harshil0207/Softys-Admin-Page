// src/pages/Setting.jsx
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  PenLine,
  Upload,
  X,
  ImagePlus,
  RefreshCw,
  Settings,
  ExternalLink,
  Image,
  CheckCircle,
  Eye,
} from "lucide-react";
import Button from "../Components/Button";
import axios from "axios";

export default function Setting() {
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  const [termsInput, setTermsInput] = useState("");
  const [file, setFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const cardVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.98 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94],
      },
    },
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  // const toggleSidebar = () => {
  //   setIsSidebarOpen(!isSidebarOpen);
  // };

  // const closeSidebar = () => {
  //   setIsSidebarOpen(false);
  // };

  /** Fetch Admin Details */
  const fetchAdminDetails = async (force = false) => {
    try {
      if (!force && (termsInput || imagePreview)) {
        console.log("Data already loaded, skipping fetch");
        return;
      }

      setFetchLoading(true);
      setError(null);

      const token = localStorage.getItem("authToken");
      if (!token) throw new Error("No auth token found");

      console.log("Fetching admin details...");
      const res = await axios.get("/api/admin/getAdminDetail", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (res.data?.err === "N" && res.data) {
        const adminData = res.data.user;
        setTermsInput(adminData.tc_link || "");
        setImagePreview(adminData.ticket_image || null);
      } else {
        console.warn("Unexpected API response:", res.data);
      }
    } catch (err) {
      console.error("Fetch failed:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch admin details"
      );
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminDetails();
  }, []);

  /** Handle file selection */
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith("image/")) {
        alert("Please select a valid image file");
        return;
      }
      if (selectedFile.size > 5 * 1024 * 1024) {
        alert("File size should be less than 5MB");
        return;
      }
      setFile(selectedFile);
      setImagePreview(URL.createObjectURL(selectedFile));
    }
  };

  /** Drag & Drop */
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith("image/")) {
      setFile(droppedFile);
      setImagePreview(URL.createObjectURL(droppedFile));
    } else {
      alert("Please drop a valid image file");
    }
  };

  /** Upload button trigger */
  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  /** Handle clicking on existing image to replace it */
  const handleImageClick = () => {
    fileInputRef.current.click();
  };

  /** Save Terms */
  const handleSaveTerms = async () => {
    if (!termsInput.trim()) {
      alert("Please enter Terms & Conditions URL.");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");

      const res = await axios.post(
        "/api/admin/add_terms",
        { tc_link: termsInput.trim() },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (res.status === 200 || res.status === 201) {
        alert("Terms & Conditions updated successfully.");
        setIsTermsModalOpen(false);
        await fetchAdminDetails(true);
      }
    } catch (err) {
      console.error("Failed to save terms:", err);
      alert(
        err.response?.data?.message || "Failed to save terms. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  /** Upload Image */
  const handleUploadImage = async () => {
    if (!file) {
      alert("Please select an image first.");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");
      const formData = new FormData();
      formData.append("ticket_image", file);

      const res = await axios.post("/api/admin/addAdminTicketImage", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.status === 200 || res.status === 201) {
        alert("Image uploaded successfully.");
        setFile(null);
        await fetchAdminDetails(true);
      }
    } catch (err) {
      console.error("Failed to upload image:", err);
      alert(
        err.response?.data?.message ||
          "Failed to upload image. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Show loader while fetching
  if (fetchLoading) {
    return (
      <>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-100">
          <div className="flex items-center justify-center min-h-screen">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-xl border border-white/20"
            >
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-blue-600/10 rounded-full animate-ping"></div>
                <RefreshCw className="w-12 h-12 animate-spin text-blue-600 relative z-10" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                Loading Settings
              </h3>
              <p className="text-gray-600">
                Please wait while we fetch your configuration...
              </p>
            </motion.div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-8"
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
              Configuration Settings
            </h2>
          </motion.div>

          {/* Status Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-8"
          ></motion.div>

          {/* Settings Grid */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            {/* Terms & Conditions Card */}
            <motion.div
              variants={cardVariants}
              whileHover={{
                y: -8,
                transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] },
              }}
              className="group relative"
            >
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-blue-700 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm"></div>
              <div className="relative bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20 h-full">
                {/* Card Header */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl flex items-center justify-center group-hover:from-blue-600 group-hover:to-blue-700 transition-all duration-300">
                      <FileText className="w-6 h-6 text-blue-600 group-hover:text-white transition-colors duration-300" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        Terms & Conditions
                      </h3>
                      <p className="text-gray-600 text-sm">
                        Manage your legal documentation
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsTermsModalOpen(true)}
                    className="p-3 rounded-xl bg-gray-50 hover:bg-blue-50 text-gray-600 hover:text-blue-600 transition-all duration-300 hover:scale-110 hover:shadow-lg"
                  >
                    <PenLine className="w-5 h-5" />
                  </button>
                </div>

                {/* Card Content */}
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                    {termsInput ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <span className="text-sm font-medium text-green-800">
                            Terms Active
                          </span>
                        </div>
                        <a
                          href={
                            termsInput.startsWith("http")
                              ? termsInput
                              : `https://${termsInput}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-colors group/link"
                        >
                          <span className="truncate max-w-xs">
                            View Terms & Conditions
                          </span>
                          <ExternalLink className="w-4 h-4 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                        </a>
                      </div>
                    ) : (
                      <div className="text-center py-6">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <FileText className="w-6 h-6 text-gray-400" />
                        </div>
                        <p className="text-gray-500 font-medium">
                          No terms configured
                        </p>
                        <p className="text-gray-400 text-sm">
                          Click edit to add your terms & conditions URL
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Ticket Image Card */}
            <motion.div
              variants={cardVariants}
              whileHover={{
                y: -8,
                transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] },
              }}
              className="group relative"
            >
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-blue-700 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm"></div>
              <div className="relative bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20 h-full">
                {/* Card Header */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl flex items-center justify-center group-hover:from-blue-600 group-hover:to-blue-700 transition-all duration-300">
                      <Image className="w-6 h-6 text-blue-600 group-hover:text-white transition-colors duration-300" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        Ticket Template
                      </h3>
                      <p className="text-gray-600 text-sm">
                        Upload your ticket design template
                      </p>
                    </div>
                  </div>
                </div>

                {/* Current Image Display - Clickable to Replace */}
                {imagePreview && !file && (
                  <div className="mb-6">
                    <div
                      className="relative group/image cursor-pointer"
                      onClick={handleImageClick}
                    >
                      <img
                        src={imagePreview}
                        alt="Current ticket template"
                        className="w-full h-48 object-cover rounded-2xl border-2 border-gray-100 transition-all duration-300 group-hover/image:border-blue-300 group-hover/image:scale-105"
                      />
                      {/* Hover overlay */}
                      <div className="absolute inset-0 opacity-0 group-hover/image:opacity-100 transition-opacity duration-300 rounded-2xl flex items-center justify-center">
                        <div className="text-white text-center">
                          <Upload className="w-8 h-8 mx-auto mb-2" />
                          <p className="font-semibold">Click to Replace</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium text-green-800">
                        Template Active
                      </span>
                    </div>
                  </div>
                )}

                {/* Upload Area - Only show when no image exists */}
                {!imagePreview && !file && (
                  <div
                    className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ${
                      isDragging
                        ? "border-blue-500 bg-blue-50 scale-105"
                        : "border-gray-200 hover:border-blue-300 hover:bg-blue-50/50"
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={handleUploadClick}
                  >
                    <div className="space-y-4">
                      <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto">
                        <Upload className="w-8 h-8 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-gray-700 font-medium">
                          Upload ticket template
                        </p>
                        <p className="text-gray-500 text-sm">
                          Drag & drop or{" "}
                          <span className="text-blue-600 font-semibold">
                            browse files
                          </span>
                        </p>
                        <p className="text-gray-400 text-xs mt-2">
                          PNG, JPEG, JPG (Max: 5MB)
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Hidden file input */}
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />

                {/* New File Preview */}
                {file && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="relative">
                      <img
                        src={URL.createObjectURL(file)}
                        alt="New template preview"
                        className="w-full h-48 object-cover rounded-2xl border-2 border-blue-200"
                      />
                      <button
                        onClick={() => {
                          setFile(null);
                          // Reset to original image if it exists
                          fetchAdminDetails(true);
                        }}
                        className="absolute top-3 right-3 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <Button
                      text={loading ? "Uploading..." : "Upload Template"}
                      onClick={handleUploadImage}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl font-semibold transition-all hover:scale-105 hover:shadow-lg disabled:hover:scale-100 disabled:opacity-50"
                      disabled={loading}
                      icon={
                        loading ? (
                          <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                        ) : (
                          <ImagePlus className="w-5 h-5 mr-2" />
                        )
                      }
                    />
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>

          {/* Refresh Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-center mt-12"
          >
            <button
              onClick={() => fetchAdminDetails(true)}
              disabled={fetchLoading}
              className="inline-flex items-center gap-3 px-8 py-4 bg-blue-800 backdrop-blur-sm hover:bg-blue-700 border border-gray-200 hover:border-gray-300 rounded-2xl font-medium text-white transition-all hover:scale-105 hover:shadow-lg disabled:hover:scale-100 disabled:opacity-50"
            >
              <RefreshCw
                className={`w-5 h-5 ${fetchLoading ? "animate-spin" : ""}`}
              />
              Refresh Configuration
            </button>
          </motion.div>
        </div>

        {/* Terms Modal */}
        <AnimatePresence>
          {isTermsModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
              onClick={() => setIsTermsModalOpen(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                transition={{ type: "spring", damping: 20, stiffness: 300 }}
                className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-gray-100 overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 px-8 py-6 border-b border-blue-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                        <FileText className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900">
                        Configure Terms & Conditions
                      </h3>
                    </div>
                    <button
                      onClick={() => setIsTermsModalOpen(false)}
                      className="p-2 hover:bg-blue-200 rounded-xl transition-colors"
                    >
                      <X className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                </div>

                <div className="p-8 space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Terms & Conditions URL
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={termsInput}
                        onChange={(e) => setTermsInput(e.target.value)}
                        className="w-full p-4 pr-12 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
                        placeholder="Enter your terms & conditions URL..."
                      />
                      <ExternalLink className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button
                      text={loading ? "Saving..." : "Save Changes"}
                      onClick={handleSaveTerms}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-semibold transition-all hover:scale-105 hover:shadow-lg disabled:hover:scale-100 disabled:opacity-50"
                      disabled={loading}
                    />
                    <Button
                      text="Cancel"
                      onClick={() => setIsTermsModalOpen(false)}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-4 rounded-2xl font-semibold transition-all hover:scale-105"
                      disabled={loading}
                    />
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
