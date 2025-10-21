"use client";

import { useEffect, useState } from "react";

export default function ResumeLoading() {
  // Using state to create animation effect since Tailwind doesn't have built-in shimmer animations
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsLoading(prev => !prev);
    }, 500);
    return () => clearInterval(interval);
  }, []);

  // Shimmer animation style
  const shimmerClass = isLoading 
    ? "bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200"
    : "bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100";
  
  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8 md:p-12 transition-all">
      {/* Header with profile */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 border-b pb-8">
        {/* Avatar */}
        <div className={`w-24 h-24 rounded-full ${shimmerClass} transition-all duration-1000`} />
        
        {/* Name and contact */}
        <div className="w-full text-center md:text-left">
          <div className={`h-10 w-3/4 md:w-1/2 rounded-md mx-auto md:mx-0 mb-4 ${shimmerClass} transition-all duration-1000`} />
          
          <div className="flex flex-col md:flex-row justify-center md:justify-start gap-4 mt-4">
            <div className={`h-5 w-32 rounded-md ${shimmerClass} transition-all duration-1000`} />
            <div className={`h-5 w-32 rounded-md ${shimmerClass} transition-all duration-1000`} />
            <div className={`h-5 w-32 rounded-md ${shimmerClass} transition-all duration-1000`} />
          </div>
          
          <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-4">
            <div className={`h-5 w-28 rounded-md ${shimmerClass} transition-all duration-1000`} />
            <div className={`h-5 w-28 rounded-md ${shimmerClass} transition-all duration-1000`} />
          </div>
        </div>
      </div>

      {/* Summary section */}
      <div className="my-8">
        <div className={`h-7 w-48 rounded-md mb-4 ${shimmerClass} transition-all duration-1000`} />
        <div className={`h-4 w-full rounded-md mb-2 ${shimmerClass} transition-all duration-1000`} />
        <div className={`h-4 w-full rounded-md mb-2 ${shimmerClass} transition-all duration-1000`} />
        <div className={`h-4 w-2/3 rounded-md ${shimmerClass} transition-all duration-1000`} />
      </div>

      {/* Experience section */}
      <div className="my-8">
        <div className={`h-7 w-48 rounded-md mb-4 ${shimmerClass} transition-all duration-1000`} />
        
        {/* First experience */}
        <div className="mb-6">
          <div className="flex justify-between items-start mb-2">
            <div>
              <div className={`h-5 w-48 rounded-md mb-2 ${shimmerClass} transition-all duration-1000`} />
              <div className={`h-4 w-40 rounded-md ${shimmerClass} transition-all duration-1000`} />
            </div>
            <div className={`h-4 w-24 rounded-md ${shimmerClass} transition-all duration-1000`} />
          </div>
          <div className={`h-4 w-full rounded-md mt-3 mb-2 ${shimmerClass} transition-all duration-1000`} />
          <div className={`h-4 w-full rounded-md mb-2 ${shimmerClass} transition-all duration-1000`} />
          
          <div className="flex flex-wrap gap-2 mt-3">
            <div className={`h-6 w-16 rounded-full ${shimmerClass} transition-all duration-1000`} />
            <div className={`h-6 w-20 rounded-full ${shimmerClass} transition-all duration-1000`} />
            <div className={`h-6 w-24 rounded-full ${shimmerClass} transition-all duration-1000`} />
          </div>
        </div>
        
        {/* Second experience */}
        <div className="mb-6">
          <div className="flex justify-between items-start mb-2">
            <div>
              <div className={`h-5 w-52 rounded-md mb-2 ${shimmerClass} transition-all duration-1000`} />
              <div className={`h-4 w-44 rounded-md ${shimmerClass} transition-all duration-1000`} />
            </div>
            <div className={`h-4 w-24 rounded-md ${shimmerClass} transition-all duration-1000`} />
          </div>
          <div className={`h-4 w-full rounded-md mt-3 mb-2 ${shimmerClass} transition-all duration-1000`} />
        </div>
      </div>

      {/* Skills section */}
      <div className="my-8">
        <div className={`h-7 w-32 rounded-md mb-4 ${shimmerClass} transition-all duration-1000`} />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <div className={`h-5 w-32 rounded-md mb-3 ${shimmerClass} transition-all duration-1000`} />
            <div className="flex flex-wrap gap-2">
              <div className={`h-6 w-20 rounded-full ${shimmerClass} transition-all duration-1000`} />
              <div className={`h-6 w-16 rounded-full ${shimmerClass} transition-all duration-1000`} />
              <div className={`h-6 w-24 rounded-full ${shimmerClass} transition-all duration-1000`} />
            </div>
          </div>
          
          <div>
            <div className={`h-5 w-28 rounded-md mb-3 ${shimmerClass} transition-all duration-1000`} />
            <div className="flex flex-wrap gap-2">
              <div className={`h-6 w-16 rounded-full ${shimmerClass} transition-all duration-1000`} />
              <div className={`h-6 w-24 rounded-full ${shimmerClass} transition-all duration-1000`} />
              <div className={`h-6 w-20 rounded-full ${shimmerClass} transition-all duration-1000`} />
            </div>
          </div>
          
          <div>
            <div className={`h-5 w-36 rounded-md mb-3 ${shimmerClass} transition-all duration-1000`} />
            <div className="flex flex-wrap gap-2">
              <div className={`h-6 w-28 rounded-full ${shimmerClass} transition-all duration-1000`} />
              <div className={`h-6 w-20 rounded-full ${shimmerClass} transition-all duration-1000`} />
            </div>
          </div>
        </div>
      </div>

      {/* Projects section */}
      <div className="my-8">
        <div className={`h-7 w-36 rounded-md mb-4 ${shimmerClass} transition-all duration-1000`} />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="flex justify-between mb-2">
              <div className={`h-5 w-40 rounded-md ${shimmerClass} transition-all duration-1000`} />
              <div className={`h-4 w-24 rounded-md ${shimmerClass} transition-all duration-1000`} />
            </div>
            <div className={`h-4 w-full rounded-md mb-2 ${shimmerClass} transition-all duration-1000`} />
            <div className={`h-4 w-5/6 rounded-md mb-3 ${shimmerClass} transition-all duration-1000`} />
            <div className="flex flex-wrap gap-2">
              <div className={`h-6 w-16 rounded-full ${shimmerClass} transition-all duration-1000`} />
              <div className={`h-6 w-20 rounded-full ${shimmerClass} transition-all duration-1000`} />
            </div>
          </div>
          
          <div>
            <div className="flex justify-between mb-2">
              <div className={`h-5 w-36 rounded-md ${shimmerClass} transition-all duration-1000`} />
              <div className={`h-4 w-24 rounded-md ${shimmerClass} transition-all duration-1000`} />
            </div>
            <div className={`h-4 w-full rounded-md mb-2 ${shimmerClass} transition-all duration-1000`} />
            <div className={`h-4 w-4/6 rounded-md mb-3 ${shimmerClass} transition-all duration-1000`} />
            <div className="flex flex-wrap gap-2">
              <div className={`h-6 w-24 rounded-full ${shimmerClass} transition-all duration-1000`} />
              <div className={`h-6 w-16 rounded-full ${shimmerClass} transition-all duration-1000`} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}