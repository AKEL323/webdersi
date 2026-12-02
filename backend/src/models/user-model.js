
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,

    // JSON yanıtında hassas ve gereksiz alanları gizle.
    toJSON: {
      transform: (doc, ret) => {
        delete ret.passwordHash;
        delete ret.__v;

        return ret;
      },
    },

    // Otomatik id sanal alanını ekleme.
    id: false,
  }
);

const User = mongoose.model("User", userSchema);

export default User;
