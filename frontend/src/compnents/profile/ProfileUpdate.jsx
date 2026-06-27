import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../navbar/Navbar';

const inputClassName =
  'mt-2 block w-full rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30';

const ProfileUpdate = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  const [bio, setBio] = useState('');
  const [profilePicture, setProfilePicture] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { username } = useParams();

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const response = await fetch(`http://localhost:8000/${username}/getuserdetails`);
        if (response.status === 200) {
          const data = await response.json();
          const { name, email, gender, age, bio } = data;
          setName(name || '');
          setEmail(email || '');
          setGender(gender || '');
          setAge(age || '');
          setBio(bio || '');
        } else {
          setError('Failed to fetch user details');
        }
      } catch (fetchError) {
        setError('Failed to fetch user details');
      }
    };

    fetchUserDetails();
  }, [username]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const formData = new FormData();
      if (newPassword) {
        formData.append('password', newPassword);
      }
      formData.append('name', name);
      formData.append('email', email);
      formData.append('gender', gender);
      formData.append('age', age);
      formData.append('bio', bio);
      if (profilePicture) {
        formData.append('profilePicture', profilePicture);
      }

      const response = await axios.patch(`http://localhost:8000/${username}/update-user`, formData);
      if (response.status === 200) {
        navigate(`/${username}/profile`);
      } else {
        setError('Failed to update profile');
      }
    } catch (submitError) {
      setError('Failed to update profile');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <div className="mx-auto max-w-4xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-700 bg-slate-900/85 p-6 shadow-[0_24px_90px_-35px_rgba(56,189,248,0.45)] backdrop-blur sm:p-8">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Profile Settings</p>
            <h1 className="mt-3 text-3xl font-bold text-white">Update Your Profile</h1>
            <p className="mt-2 text-sm text-slate-300">Keep your details current so your mental wellness journey stays personalized.</p>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="username" className="text-sm font-medium text-slate-200">Username</label>
              <input type="text" name="username" id="username" value={username} disabled className={`${inputClassName} cursor-not-allowed opacity-70`} />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="name" className="text-sm font-medium text-slate-200">Name</label>
              <input
                type="text"
                name="name"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClassName}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="email" className="text-sm font-medium text-slate-200">Email</label>
              <input
                type="email"
                name="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="age" className="text-sm font-medium text-slate-200">Age</label>
              <input
                type="number"
                name="age"
                id="age"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="gender" className="text-sm font-medium text-slate-200">Gender</label>
              <select
                id="gender"
                name="gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className={inputClassName}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non Binary">Non Binary</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="newPassword" className="text-sm font-medium text-slate-200">New Password</label>
              <input
                type="password"
                name="newPassword"
                id="newPassword"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Leave blank to keep existing password"
                className={inputClassName}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="profilePicture" className="text-sm font-medium text-slate-200">Profile Picture</label>
              <input
                type="file"
                name="profilePicture"
                id="profilePicture"
                accept="image/*"
                onChange={(e) => setProfilePicture(e.target.files?.[0] || null)}
                className={`${inputClassName} file:mr-4 file:rounded-lg file:border-0 file:bg-cyan-400 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-slate-950 hover:file:bg-cyan-300`}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="bio" className="text-sm font-medium text-slate-200">Bio</label>
              <textarea
                id="bio"
                name="bio"
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className={inputClassName}
                placeholder="Write a few sentences about yourself."
              />
            </div>

            {error && <p className="sm:col-span-2 text-sm font-medium text-rose-300">{error}</p>}

            <div className="sm:col-span-2 mt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="rounded-xl border border-slate-500 bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-cyan-300 hover:text-cyan-200"
                onClick={() => navigate(`/${username}/profile`)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileUpdate;
