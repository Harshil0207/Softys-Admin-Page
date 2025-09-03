import {
  createTicket,
  updateTicketStatus,
  updatePrize,
} from "../services/ticket.service.js";

const createTicketController = async (req, res) => {
  try {
    const { user_id } = req.body;
    if (!req.file)
      return res.status(400).json({ err: "Y", msg: "Ticket photo required" });

    const ticket = await createTicket(user_id, req.file.path); // local path or S3
    res.json({
      ticket_id: ticket.ticket_id,
      ticket_status: ticket.ticket_status,
    });
  } catch (err) {
    res.status(500).json({ err: "Y", msg: err.message });
  }
};

const updateTicketStatusController = async (req, res) => {
  try {
    const { ticketId, status, amount, spin_token, reject_code } = req.body;
    const userId = req._id; // comes from authMiddleware

    const updatedTicket = await updateTicketStatus({
      userId,
      ticketId,
      status,
      amount,
      spin_token,
      reject_code,
    });

    res.status(200).json({
      err: "Y",
      msg: "Ticket status updated successfully",
      ticket: updatedTicket,
    });
  } catch (error) {
    res.status(400).json({ err: "Y", msg: error.message });
  }
};

const updatePrizeController = async (req, res) => {
  try {
    const { ticket_id } = req.params;
    const { prize_won } = req.body;
    const updated = await updatePrize(ticket_id, prize_won);
    res.json({ err: "N", updated });
  } catch (err) {
    res.status(500).json({ err: "Y", msg: err.message });
  }
};

export {
  createTicketController,
  updateTicketStatusController,
  updatePrizeController,
};
