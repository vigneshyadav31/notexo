import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const NoteSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
      trim: true,
    },
    content: {
      type: String,
      default: "",
    },
    visits: {
      type: Number,
      default: 0,
    },
    password: {
      type: String,
      default: "",
    },
    isProtected: {
      type: Boolean,
      default: false,
    },
    isReadOnly: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);


NoteSchema.pre("save", async function (next) {
  if (this.isModified("password") && this.password.trim() !== "") {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

NoteSchema.methods.isPasswordValid = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.models.Note || mongoose.model("Note", NoteSchema);
