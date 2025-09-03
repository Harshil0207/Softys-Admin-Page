import {
  createUser,
  getUserScore,
  getTotalUsers,
  getUserListByStatus,
  getUserDetail,
} from "../services/user.service.js";
import { createTicket } from "../services/ticket.service.js";

const createUserController = async (req, res) => {
  try {
    const { user_id, first_name, email, state_mx, tnc_accepted } = req.body;
    const user = await createUser({
      user_id,
      first_name,
      email,
      state_mx,
      tnc_accepted,
    });

    if (user.error)
      return res.status(400).json({ err: "Y", msg: user.message });

    // also create a first ticket if photo is uploaded
    let ticketResponse = null;
    if (req.file) {
      const fileUrl = req.file.path; // later: S3 URL
      const ticket = await createTicket(user_id, fileUrl);
      ticketResponse = {
        ticket_id: ticket.ticket_id,
        ticket_status: ticket.ticket_status,
      };
    }

    res.json(
      { err: "N", ticketResponse } || { err: "N", user_id: user.user_id }
    );
  } catch (err) {
    res.status(500).json({ err: "Y", msg: err.message });
  }
};

const getUserScoreController = async (req, res) => {
  try {
    const { user_id } = req.params;
    const score = await getUserScore(user_id);
    if (!score)
      return res.status(404).json({ err: "Y", msg: "No valid tickets" });
    res.json({ err: "N", score });
  } catch (err) {
    res.status(500).json({ err: "Y", msg: err.message });
  }
};

const getTotalUsersController = async (req, res) => {
  try {
    // const userId = req.user.id;
    const total = await getTotalUsers();

    res.json({ err: "Y", total_users: total });
  } catch (err) {
    res.status(500).json({ err: "Y", msg: err.message });
  }
};

const getUserListController = async (req, res) => {
  try {
    const { status } = req.params; // from URL
    const validStatuses = [
      "ALL",
      "PENDING",
      "VALID",
      "REJECTED",
      "DUPLICATE",
      "OUT_OF_SCOPE",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ err: "Y", msg: "Invalid ticket status" });
    }

    const users = await getUserListByStatus(status);
    res.json({ err: "Y", count: users.length, users });
  } catch (err) {
    res.status(500).json({ err: "Y", msg: err.message });
  }
};

const getUserDetails = async (req, res) => {
  try {
    const userId = req.params.user_id; // coming from auth middleware
    const result = await getUserDetail(userId);

    if (!result.success) {
      return res.status(404).json(result);
    }

    res.json({ err: "Y", details: result.data });
  } catch (error) {
    res.status(500).json({ err: "Y", msg: error.message });
  }
};

export {
  createUserController,
  getUserScoreController,
  getTotalUsersController,
  getUserListController,
  getUserDetails,
};
