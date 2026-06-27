import React, { useState, useEffect } from 'react';
import Navbar from '../navbar/Navbar';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

import Loader from "react-js-loader";
import Readjournal from '../journal/Readjournal';
import defaultProfilePicture from './download2.jpg';

const Profile = () => {
  const [userDetails, setUserDetails] = useState(null);

  // Accessing username from URL params
  const { username } = useParams();

  useEffect(() => {
    // Function to fetch user details
    const fetchUserDetails = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/${username}/getuserdetails`);
        // Set user details in state
        console.log(response);
        setUserDetails(response.data);
      } catch (error) {
        console.error('Error fetching user details:', error);
      }
    };

    // Call the function to fetch user details when component mounts
    fetchUserDetails();
  }, [username]); // Fetch user details whenever username changes

  if (!userDetails) {
    // If userDetails is null, show the loader
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <Loader type="spinner-cub" bgColor={"black"} color={"#FFFFFF"} title={"spinner-cub"} size={100} />
      </div>
    )
  }

  return (
    <>
      <Navbar />
      <main className="mt-20 min-h-screen bg-slate-950 pb-16 text-slate-100">
        <section className="relative block h-[360px] sm:h-[420px]">
          <div
            className="absolute top-0 h-full w-full bg-cover bg-center"
            style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1499336315816-097655dcfbda?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=crop&w=2710&q=80')",
            }}
          >
            <span className="absolute h-full w-full bg-slate-950/65"></span>
          </div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.35),transparent_45%),radial-gradient(circle_at_80%_30%,rgba(16,185,129,0.25),transparent_50%)]" />
          <div className="relative mx-auto flex h-full w-full max-w-6xl items-end px-4 pb-12 sm:px-6 lg:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">Your Dashboard</p>
              <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{userDetails.name}</h1>
              <p className="mt-2 text-sm text-slate-200">Track your growth, journals, and wellbeing in one place.</p>
            </div>
          </div>
        </section>
        <section className="relative mx-auto -mt-20 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-700 bg-slate-900/90 p-6 shadow-[0_24px_90px_-35px_rgba(56,189,248,0.5)] backdrop-blur sm:p-8">
            <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
              <div className="flex flex-col items-center">
                <div className="rounded-full border-4 border-cyan-300/60 p-1">
                  <img
                    alt="Profile"
                    src={userDetails.profilePicture ? `http://localhost:8000/${userDetails.profilePicture}` : defaultProfilePicture}
                    className="h-40 w-40 rounded-full object-cover sm:h-44 sm:w-44"
                  />
                </div>
                <div className="mt-5 w-full space-y-3">
                  <a
                    className="block rounded-xl bg-cyan-400 px-4 py-2 text-center text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                    href={`/${userDetails.username}/updateprofile`}
                  >
                    Update Profile
                  </a>
                  <Link to={`/${username}/createjournal`}>
                    <button
                      className="w-full rounded-xl border border-slate-500 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-cyan-300 hover:text-cyan-200"
                      type="button"
                    >
                      Create Journal
                    </button>
                  </Link>
                </div>
              </div>
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-700 pb-5">
                  <div>
                    <h2 className="text-2xl font-bold text-white sm:text-3xl">{userDetails.name}</h2>
                    <p className="mt-1 text-sm text-slate-300">@{userDetails.username}</p>
                  </div>
                  <div className="rounded-2xl border border-cyan-300/30 bg-cyan-400/10 px-5 py-3 text-center">
                    <p className="text-2xl font-bold text-cyan-200">{userDetails.journals.length}</p>
                    <p className="text-xs uppercase tracking-wider text-cyan-100">Journals</p>
                  </div>
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
                    <p className="text-xs uppercase tracking-wider text-slate-400">Email</p>
                    <p className="mt-2 text-sm font-medium text-slate-100 break-all">{userDetails.email}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
                    <p className="text-xs uppercase tracking-wider text-slate-400">Age</p>
                    <p className="mt-2 text-sm font-medium text-slate-100">{userDetails.age}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4 sm:col-span-2">
                    <p className="text-xs uppercase tracking-wider text-slate-400">Bio</p>
                    <p className="mt-2 text-sm leading-7 text-slate-200">
                      {userDetails.bio || 'Add a short bio to personalize your profile experience.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="mx-auto mt-12 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-700 bg-slate-900/70 p-4 sm:p-6">
            <h3 className="mb-4 text-xl font-semibold text-white">Your Journals</h3>
            <Readjournal />
          </div>
        </section>
      </main>
    </>
  );
};

export default Profile;
