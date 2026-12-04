"use server";

import {
  gantiPasswordPengguna,
  keluarPengguna,
  loginPengguna,
} from "@/app/actions/auth";

export async function loginAdmin(stateSebelumnya, formData) {
  return loginPengguna(stateSebelumnya, formData);
}

export async function keluarAdmin() {
  return keluarPengguna();
}

export async function gantiPasswordAdmin(stateSebelumnya, formData) {
  return gantiPasswordPengguna(stateSebelumnya, formData);
}
