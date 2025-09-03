import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Eye, X, ChevronDown, ChevronUp } from "lucide-react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import axios from "axios";
import Button from "../Components/Button";
import { useDragScroll } from "../hooks/useDragScroll";

export default function UserDetails() {
  const { id } = useParams(); // user_id from route
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [photoModal, setPhotoModal] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [newStatus, setNewStatus] = useState("Pending");
  const [rejectionCode, setRejectionCode] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [amountUrl, setAmountUrl] = useState("");
  const [spinUrl, setSpinUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const scrollRef = useDragScroll();

  const statusColors = {
    PENDING: "bg-yellow-200 text-yellow-800",
    VALID: "bg-green-200 text-green-800",
    REJECTED: "bg-red-200 text-red-800",
    DUPLICATE: "bg-blue-200 text-blue-800",
    "OUT OF SCOPE": "bg-purple-200 text-purple-800",
  };

  // Date format helpers
  const formatDateShort = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }); // Aug 12, 2024
  };

  const formatDateFull = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Fields shown for the user summary (from backend details.user)
  const fieldsToShow = [
    { key: "first_name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "user_id", label: "User ID" },
    { key: "state_mx", label: "State" },
    { key: "points_total", label: "Points Total" },
    { key: "tnc_accepted", label: "T&C Accepted" },
    { key: "createdAt", label: "Created Date" },
    { key: "last_interaction_at", label: "Last Interaction" },
  ];
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const updateScrollProgress = () => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) {
        setScrollProgress(100);
      } else {
        setScrollProgress((el.scrollLeft / maxScroll) * 100);
      }
    };

    el.addEventListener("scroll", updateScrollProgress);
    updateScrollProgress();

    return () => {
      el.removeEventListener("scroll", updateScrollProgress);
    };
  }, [scrollRef]);

  // Fetch details by user_id
  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError("");
      try {
        const token = localStorage.getItem("authToken");
        const response = await axios.get(`/api/users/details/${id}`, {
          headers: token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : undefined,
        });

        // Robust parsing for { details: { user, tickets } }
        const root = response?.data?.details || response?.data || {};
        const userObj = root.user || null;
        const ticketsArr = Array.isArray(root.tickets) ? root.tickets : [];

        const latestInteractionTs = ticketsArr.reduce((max, t) => {
          const raw =
            t.last_interaction_at ||
            t.updatedAt ||
            t.createdAt ||
            t.created_date;
          const ts = raw ? new Date(raw).getTime() : 0;
          return ts > max ? ts : max;
        }, 0);
        const userWithInteraction = {
          ...userObj,
          last_interaction_at:
            userObj?.last_interaction_at ||
            (latestInteractionTs
              ? new Date(latestInteractionTs).toISOString()
              : undefined),
        };
        setUser(userWithInteraction);

        // Normalize tickets to current UI schema - FIXED: Use ticket_photo_url correctly
        const normalized = ticketsArr.map((t, idx) => ({
          id: t._id || t.ticket_id || idx,
          title: `Ticket ${idx + 1}`,
          data: {
            ID: t.user_id || "",
            Photo: t.ticket_photo_url || "", // FIXED: Use correct backend key
            Status: t.ticket_status || "Pending",
            "Created Date": formatDateShort(t.created_date || t.createdAt),
            "Points Earned": t.points_earned ?? 0,
            "Ticket ID": t.ticket_id || "-",
            "Amount Softys": t.amount_softys || "-",
            "Prize Won": t.prize_won || "-",
            "Rejection Code": t.rejection_code || "",
            "Price Reedem": t.price_reedem || "",
            "Spin Token": t.spin_token || "-",
          },
          // Store original ticket data for reference
          originalData: t,
        }));
        setTickets(normalized);
      } catch (err) {
        console.error("[UserDetails] Failed to fetch details:", err);
        setError(
          "Unable to load user details. Please verify Authorization token and try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-gray-600">
        Loading user...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-red-600">{error}</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 flex items-center gap-2 text-blue-600 hover:underline"
        >
          <ArrowLeft className="w-5 h-5" /> Back
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <p className="text-gray-500 text-lg">⚠️ User not found</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 flex items-center gap-2 text-blue-600 hover:underline"
        >
          <ArrowLeft className="w-5 h-5" /> Back
        </button>
      </div>
    );
  }

  const mapStatusToApi = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "valid") return "VALID";
    if (s === "rejected") return "REJECTED";
    if (s === "duplicate") return "DUPLICATE";
    if (s === "out of scope" || s === "out_of_scope") return "OUT_OF_SCOPE";
    return "PENDING";
  };

  const getRejectCodeShort = (full) => {
    if (!full) return "";
    // Expect formats like "R01. ..." -> return "R01"
    const match = String(full)
      .trim()
      .match(/^(R\d{2})/i);
    return match ? match[1].toUpperCase() : String(full).trim().toUpperCase();
  };

  const saveStatus = async () => {
    if (!photoModal) return;

    const ticketIdx = photoModal.index;
    const current = tickets[ticketIdx];
    const ticketId = current?.id;
    if (!ticketId || ticketId === "-") {
      alert("Ticket ID is required.");
      console.log("Invalid ticket ID:", ticketId);
      return;
    }

    const statusForApi = mapStatusToApi(newStatus);

    // Build payload based on rules
    let payload = { ticketId, status: statusForApi };

    // ✅ VALID Case
    if (statusForApi === "VALID") {
      if (!amountUrl || !spinUrl) {
        alert("Amount and Spin Token are required for VALID status.");
        return;
      }

      const amount = Number(amountUrl);
      if (isNaN(amount) || amount <= 0) {
        alert("Amount must be a valid positive number.");
        return;
      }

      payload.amount = amount;
      payload.spin_token = spinUrl.trim();

      // ✅ Ensure reject_code is not added
      // delete payload.reject_code;

      // console.log("Payload for VALID:", payload);
    }

    // ✅ REJECTED Case
    if (statusForApi === "REJECTED") {
      let code = rejectionCode;
      if (!code && customReason) {
        code = "R08. Otro";
      }
      const shortCode = getRejectCodeShort(code); // e.g., R01, R02, etc.
      if (!shortCode) {
        alert("Reject code is required for REJECTED status.");
        return;
      }

      payload.reject_code = shortCode; // ✅ backend expects this
      // ✅ Ensure no extra fields remain
      delete payload.amount;
      delete payload.spin_token;
    }

    try {
      setSaving(true);
      const token = localStorage.getItem("authToken");
      console.log("Saving status with payload:", payload);
      console.log("Using token:", token);

      const response = await axios.put("/api/tickets/ticketStatus", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });

      console.log("Update response:", response);

      if (response.status === 200) {
        const updatedTickets = [...tickets];
        updatedTickets[ticketIdx].data.Status = newStatus;

        if (statusForApi === "VALID") {
          updatedTickets[ticketIdx].data["Amount Softys"] = payload.amount;
          updatedTickets[ticketIdx].data["Spin Token"] = payload.spin_token;
          updatedTickets[ticketIdx].data["Rejection Code"] = "";
        } else if (statusForApi === "REJECTED") {
          updatedTickets[ticketIdx].data["Rejection Code"] =
            payload.reject_code;
        }

        setTickets(updatedTickets);

        alert(`Ticket status updated to ${newStatus}`);
        setPhotoModal(null);
        setNewStatus("Pending");
        setRejectionCode("");
        setAmountUrl("");
        setSpinUrl("");
      }
    } catch (e) {
      console.error("Failed to update status", e);

      let errorMessage = "Failed to update status.";
      if (e.response?.data?.message) {
        errorMessage = e.response.data.message;
      } else if (e.response?.status === 400) {
        console.log("Bad Request details:", e.response.data);
        errorMessage = "Bad Request: Check required fields.";
      }
      alert(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-7xl mx-auto mt-10 px-4"
    >
      {/* Back Button */}
      <button
        onClick={() => {
          // Navigate back to UserList with current filter state
          const currentFilter = location.state?.filter || "All";
          navigate("/customers", {
            state: {
              status: currentFilter,
              preserveFilter: true,
            },
          });
        }}
        className="flex items-center gap-2 mb-6 text-gray-700 hover:text-blue-600 transition"
      >
        <ArrowLeft className="w-5 h-5" /> Back
      </button>

      {/* User Info Card */}
      <div className="bg-gradient-to-br from-blue-50 via-white to-gray-50 shadow-2xl rounded-2xl p-6 sm:p-8 border border-gray-100">
        <div className="flex flex-col md:flex-row items-center gap-4 sm:gap-6">
          {/* Profile Icon */}
          <div className="w-24 h-24 sm:w-34 sm:h-34 rounded-full bg-blue-800/90 flex items-center justify-center text-white text-4xl sm:text-6xl font-bold shadow-lg">
            {user.first_name ? user.first_name.charAt(0).toUpperCase() : "U"}
          </div>

          {/* User Info Grid */}
          <div className="flex-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {fieldsToShow.map(({ key, label }) => {
                let displayValue = "-";
                if (key === "tnc_accepted") {
                  displayValue = user[key] ? "Yes" : "No";
                } else if (key === "createdAt") {

                  displayValue = formatDateShort(user.createdAt);
                } else if (key === "last_interaction_at") {
                  displayValue = formatDateFull(user.last_interaction_at);
                } else {
                  displayValue = user[key] ?? "-";
                }
                return (
                  <div
                    key={key}
                    className="bg-gray-50 p-3 sm:p-4 rounded-xl shadow-inner hover:shadow-lg transition"
                  >
                    <span className="text-gray-500 text-xs sm:text-sm">
                      {label}
                    </span>
                    <span className="font-semibold text-gray-900 mt-1 block text-sm sm:text-base">
                      {String(displayValue)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Tickets */}
      <div className="flex items-center gap-3 mt-8 sm:mt-10 mb-3 sm:mb-4">
        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
          <Eye className="w-5 h-5 text-blue-600" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
          User Tickets
        </h2>
      </div>

      {tickets.length === 0 ? (
        <div className="bg-white shadow-xl rounded-2xl p-6 sm:p-8 text-center border border-gray-100">
          <p className="text-gray-500 text-base sm:text-lg">
            No tickets found for this user
          </p>
        </div>
      ) : (
        <div className="relative">
          <div
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto pb-4 scroll-smooth select-none cursor-grab active:cursor-grabbing"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              WebkitOverflowScrolling: "touch",
              scrollBehavior: "smooth",
              WebkitScrollbar: { display: "none" },
            }}
            // onWheel={(e) => {
            //   e.preventDefault();
            //   const container = e.currentTarget;
            //   const scrollAmount = e.deltaY > 0 ? 200 : -200;
            //   container.scrollLeft += scrollAmount;
            // }}
          >
            {tickets.map((ticket, idx) => (
              <div
                key={ticket.id}
                className="flex-shrink-0 w-[90%] xs:w-[320px] sm:w-[350px] bg-white shadow-xl rounded-2xl p-4 border border-gray-100 hover:shadow-2xl transition-all snap-center"
              >
                <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">
                  {ticket.title}
                </h3>
                <div className="space-y-2">
                  {Object.entries(ticket.data).map(([key, value]) => (
                    <div
                      key={key}
                      className="flex justify-between items-center p-2 bg-gray-50 rounded-lg gap-2 sm:gap-3"
                    >
                      <span className="text-gray-500 text-xs sm:text-sm">
                        {key}
                      </span>
                      {key === "Status" ? (
                        <span
                          className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-semibold ${
                            statusColors[value] || "bg-gray-200 text-gray-800"
                          }`}
                        >
                          {value}
                        </span>
                      ) : key === "Photo" && value ? (
                        <button
                          className="bg-blue-600/50 text-blue-800 text-xs sm:text-sm font-semibold px-2 sm:px-3 py-1 rounded-full hover:bg-blue-600/80 transition flex items-center gap-1 sm:gap-2"
                          onClick={() => {
                            setPhotoModal({
                              ...ticket.data,
                              index: idx,
                              title: ticket.title,
                            });
                            setNewStatus(ticket.data.Status || "Pending");
                            setRejectionCode("");
                            setAmountUrl("");
                            setSpinUrl("");
                          }}
                        >
                          <Eye className="w-4 h-4" /> View
                        </button>
                      ) : key === "Photo" && !value ? (
                        <span className="text-gray-400 text-xs sm:text-sm italic">
                          No image
                        </span>
                      ) : key === "Rejection Code" && !value ? null : (
                        <span className="font-medium text-gray-800 text-xs sm:text-sm">
                          {String(value)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal */}
      {photoModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-md z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="relative w-full max-w-5xl max-h-[95vh] overflow-hidden"
          >
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100/50">
              {/* Header */}
              <div className="relative bg-gray-300/50 backdrop-blur-sm px-6 py-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-black/90 flex items-center gap-3">
                    {photoModal.title}
                  </h3>
                  <button
                    className="p-2 hover:bg-red-600 bg-red-600 rounded-xl transition-colors duration-200 text-white/80 hover:text-white"
                    onClick={() => setPhotoModal(null)}
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <div className="absolute inset-0 bg-white/20 pointer-events-none"></div>
              </div>

              {/* Content */}
              <div className="flex flex-col lg:flex-row min-h-[500px] max-h-[calc(95vh-80px)] overflow-y-auto">
                {/* Left Side - Image */}
                <div className="lg:w-1/2 p-6 bg-gradient-to-br from-gray-50 to-gray-100/50 flex items-center justify-center">
                  {photoModal.Photo ? (
                    <div className="relative w-full max-w-md">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-2xl blur-xl"></div>
                      <img
                        src={photoModal.Photo}
                        alt="Ticket"
                        className="relative rounded-2xl shadow-2xl w-full object-cover max-h-96 border-4 border-white/50"
                        onError={(e) => {
                          console.error(
                            "Failed to load image:",
                            photoModal.Photo
                          );
                          e.target.style.display = "none";
                          e.target.nextSibling.style.display = "block";
                        }}
                      />
                      <div className="relative hidden flex-col items-center justify-center h-96 text-red-500 bg-red-50/80 rounded-2xl border-4 border-red-200/50 backdrop-blur-sm">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                          <X className="w-8 h-8 text-red-500" />
                        </div>
                        <p className="text-sm font-medium text-center px-4">
                          Failed to load image
                        </p>
                        <p className="text-xs text-red-400 mt-2 px-4 text-center break-all">
                          {photoModal.Photo}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-96 text-gray-400 bg-gray-50/80 rounded-2xl border-4 border-gray-200/50 w-full max-w-md backdrop-blur-sm">
                      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                        <Eye className="w-10 h-10 text-gray-300" />
                      </div>
                      <p className="text-lg font-medium">No Photo Available</p>
                      <p className="text-sm text-gray-500 mt-2">
                        This ticket has no associated image
                      </p>
                    </div>
                  )}
                </div>

                {/* Right Side - Details */}
                <div className="lg:w-1/2 p-6 bg-white">
                  <div className="space-y-6 h-full flex flex-col">
                    {/* Ticket Details */}

                    {/* Status Management */}
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50/50 rounded-2xl p-5 border border-blue-100 shadow-sm flex-1">
                      <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <div className="w-6 h-6 bg-blue-500 rounded-lg flex items-center justify-center">
                          <div className="w-3 h-3 bg-white rounded-full"></div>
                        </div>
                        Status Management
                      </h4>

                      {/* Status Dropdown - Preserved styling */}
                      <div className="relative mb-4">
                        <label className="block text-gray-700 font-medium mb-2">
                          Status
                        </label>
                        <motion.div
                          className={`w-full px-4 py-3 rounded-2xl flex justify-between items-center cursor-pointer text-base font-semibold transition-all duration-200
            ${statusColors[newStatus] || "bg-gray-200 text-gray-800"}
            ${
              dropdownOpen
                ? "border-blue-500 shadow-md ring-2 ring-blue-200"
                : "border-gray-300"
            }
          `}
                          onClick={() => setDropdownOpen((prev) => !prev)}
                          whileTap={{ scale: 0.98 }}
                        >
                          {newStatus}
                          {dropdownOpen ? (
                            <ChevronUp className="w-5 h-5 ml-2" />
                          ) : (
                            <ChevronDown className="w-5 h-5 ml-2" />
                          )}
                        </motion.div>

                        <AnimatePresence>
                          {dropdownOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: 8, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 8, scale: 0.95 }}
                              transition={{ duration: 0.2, ease: "easeOut" }}
                              className="absolute top-full mt-2 w-full bg-white border border-gray-200 
                         rounded-xl shadow-xl overflow-hidden z-50 ring-1 ring-black/5"
                            >
                              {Object.keys(statusColors).map((status) => (
                                <motion.div
                                  key={status}
                                  whileHover={{
                                    scale: 1.01,
                                    backgroundColor: "#f8fafc",
                                  }}
                                  whileTap={{ scale: 0.97 }}
                                  onClick={() => {
                                    setNewStatus(status);
                                    setDropdownOpen(false);
                                    setRejectionCode("");
                                  }}
                                  className={`px-4 py-3 cursor-pointer text-sm sm:text-base 
                              font-medium transition-colors duration-200 
                              hover:text-gray-900 ${statusColors[status]}`}
                                >
                                  {status}
                                </motion.div>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Conditional Fields */}
                      {newStatus === "REJECTED" && (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-gray-700 font-medium mb-2">
                              Rejection Reason
                            </label>
                            <select
                              value={rejectionCode}
                              onChange={(e) => setRejectionCode(e.target.value)}
                              className="w-full border border-gray-300 rounded-2xl px-4 py-3 text-sm text-gray-700 focus:ring-2 focus:ring-red-400 shadow-sm bg-white"
                            >
                              <option value="">Select Reason</option>
                              <option value="R01. Ilegible / Recorte incorrecto">
                                R01. Ilegible / Recorte incorrecto
                              </option>
                              <option value="R02. Sin productos Softys participantes">
                                R02. Sin productos Softys participantes
                              </option>
                              <option value="R03. Monto Softys < $250">
                                R03. Monto Softys less than $250
                              </option>
                              <option value="R04. Tienda no participante">
                                R04. Tienda no participante
                              </option>
                              <option value="R05. Fuera de fechas (ticket o registro)">
                                R05. Fuera de fechas (ticket o registro)
                              </option>
                              <option value="R06. Duplicado (mismo folio/date/importe/imagen)">
                                R06. Duplicado (mismo folio/date/importe/imagen)
                              </option>
                              <option value="R07. Alteración evidente">
                                R07. Alteración evidente
                              </option>
                              <option value="R08. Otro">R08. Otro</option>
                            </select>
                          </div>

                          {rejectionCode === "R08. Otro" && (
                            <input
                              type="text"
                              value={customReason}
                              onChange={(e) => setCustomReason(e.target.value)}
                              placeholder="Enter custom reason"
                              className="w-full border border-gray-300 rounded-2xl px-4 py-3 text-sm text-gray-700 focus:ring-2 focus:ring-red-400 shadow-sm bg-white"
                            />
                          )}
                        </div>
                      )}

                      {newStatus === "VALID" && (
                        <div className="space-y-4">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={amountUrl}
                            onChange={(e) => setAmountUrl(e.target.value)}
                            placeholder="Amount Softys"
                            className="w-full border border-gray-300 rounded-2xl px-4 py-3 text-sm text-gray-700 focus:ring-2 focus:ring-green-400 shadow-sm bg-white"
                          />
                          <input
                            type="text"
                            value={spinUrl}
                            onChange={(e) => setSpinUrl(e.target.value)}
                            placeholder="Spin Token"
                            className="w-full border border-gray-300 rounded-2xl px-4 py-3 text-sm text-gray-700 focus:ring-2 focus:ring-green-400 shadow-sm bg-white"
                          />
                        </div>
                      )}

                      {/* Save Button */}
                      <div className="mt-6 pt-4 border-t border-blue-200">
                        <Button
                          text={saving ? "Saving..." : "Save Changes"}
                          onClick={saveStatus}
                          disabled={saving}
                          className={`w-full py-3 rounded-2xl text-white text-base font-semibold shadow-lg transition-all duration-200 ${
                            saving
                              ? "bg-gray-400 cursor-not-allowed"
                              : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl transform hover:-translate-y-0.5"
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
