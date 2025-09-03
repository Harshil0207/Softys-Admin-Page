import { Ticket } from "../models/ticket.model.js";
import { User } from "../models/user.model.js";

const createTicket = async (user_id, fileUrl) => {
  try {
    const ticket = new Ticket({
      user_id,
      ticket_photo_url: fileUrl,
    });
    await ticket.save();
    return ticket;
  } catch (error) {
    throw new Error(`${error.message}`);
  }
};

const updatePrize = async (ticket_id, prize_won) => {
  try {
    return await Ticket.findOneAndUpdate(
      { ticket_id },
      { prize_won, last_interaction_at: new Date() },
      { new: true }
    );
  } catch (error) {
    throw new Error(`${error.message}`);
  }
};

const updateTicketStatus = async ({
  ticketId,
  status,
  amount,
  spin_token,
  reject_code,
}) => {
  const allowedStatus = [
    "PENDING",
    "VALID",
    "REJECTED",
    "DUPLICATE",
    "OUT_OF_SCOPE",
  ];
  if (!allowedStatus.includes(status)) {
    throw new Error("Invalid ticket status");
  }

  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw new Error("Ticket not found");

  // Update fields based on status
  ticket.ticket_status = status;

  if (status === "VALID") {
    if (!amount || !spin_token) {
      throw new Error("Amount and spin_token are required for VALID status");
    }
    ticket.ticket_amount_softys = amount;
    ticket.points_earned = Number(amount) * 10;
    ticket.spin_token = spin_token;
    ticket.reject_code = "";
  }

  if (status === "REJECTED") {
    if (!reject_code) {
      throw new Error("Reason is required for REJECTED status");
    }
    ticket.reject_code = reject_code;
    ticket.points_earned = 0;
    ticket.ticket_amount_softys = 0;
    ticket.spin_token = "";
  }
  if (status === "DUPLICATE" || status === "OUT_OF_SCOPE") {
    ticket.reject_code = "";
    ticket.points_earned = 0;
    ticket.ticket_amount_softys = 0;
    ticket.spin_token = "";
  }

  // Track who updated
  ticket.updatedAt = new Date();

  await ticket.save();

  // 🔹 Recalculate user's total points
  const totalPoints = await Ticket.aggregate([
    { $match: { user_id: ticket.user_id, ticket_status: "VALID" } },
    { $group: { _id: null, total: { $sum: "$points_earned" } } },
  ]);

  const points_total = totalPoints.length ? totalPoints[0].total : 0;
  await User.findOneAndUpdate({ user_id: ticket.user_id }, { points_total });

  return ticket;
};

export { createTicket, updateTicketStatus, updatePrize };
