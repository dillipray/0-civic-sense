import Link from 'next/link';
import { ArrowRight, CheckCircle2, Map, Shield } from 'lucide-react';
import ReportForm from '@/components/ReportForm';
import RecentPosts from '@/components/RecentPosts';
import Navbar from '@/components/Navbar';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main>
        {/* Hero Section */}
        <div className="relative bg-white overflow-hidden">
          <div className="max-w-7xl mx-auto">
            <div className="relative z-10 pb-8 bg-white sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
              <svg
                className="hidden lg:block absolute right-0 inset-y-0 h-full w-48 text-white transform translate-x-1/2"
                fill="currentColor"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <polygon points="50,0 100,0 50,100 0,100" />
              </svg>

              <div className="pt-10 sm:pt-12 px-4 sm:px-6 md:pt-16 lg:pt-20 lg:px-8 xl:pt-28">
                <div className="sm:text-center lg:text-left">
                  <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                    <span className="block xl:inline">Better Community,</span>{' '}
                    <span className="block text-blue-600 xl:inline">One Report at a Time</span>
                  </h1>
                  <p className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                    Spot a pothole? Broken streetlight? Garbage pileup? Report it instantly and track the resolution. Together, we make our city cleaner and safer.
                  </p>
                  <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                    <div className="rounded-md shadow">
                      <a
                        href="#report"
                        className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 md:py-4 md:text-lg transition-all hover:shadow-lg"
                      >
                        Report Now
                      </a>
                    </div>
                    <div className="mt-3 sm:mt-0 sm:ml-3">
                      <a
                        href="#recent"
                        className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 md:py-4 md:text-lg transition-all"
                      >
                        View Recent Posts
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2 bg-gray-100">
            <div className="h-56 w-full object-cover sm:h-72 md:h-96 lg:w-full lg:h-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white p-8">
              <div className="text-center">
                <Map className="w-24 h-24 mx-auto mb-4 opacity-80" />
                <h3 className="text-2xl font-bold">Live Community Map</h3>
                <p className="opacity-75">Connect with your neighborhood.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="py-12 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="lg:text-center">
              <h2 className="text-base text-blue-600 font-semibold tracking-wide uppercase">How it works</h2>
              <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                Simple, Transparent, Effective
              </p>
            </div>

            <div className="mt-10">
              <dl className="space-y-10 md:space-y-0 md:grid md:grid-cols-3 md:gap-x-8 md:gap-y-10">
                <div className="relative">
                  <dt>
                    <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-blue-500 text-white">
                      <Map className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <p className="ml-16 text-lg leading-6 font-medium text-gray-900">1. Pin Location</p>
                  </dt>
                  <dd className="mt-2 ml-16 text-base text-gray-500">
                    Select the exact location of the issue on the map or enter the address.
                  </dd>
                </div>

                <div className="relative">
                  <dt>
                    <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-blue-500 text-white">
                      <Shield className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <p className="ml-16 text-lg leading-6 font-medium text-gray-900">2. Describe & Upload</p>
                  </dt>
                  <dd className="mt-2 ml-16 text-base text-gray-500">
                    Add a photo and details about the problem to help authorities understand it better.
                  </dd>
                </div>

                <div className="relative">
                  <dt>
                    <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-blue-500 text-white">
                      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <p className="ml-16 text-lg leading-6 font-medium text-gray-900">3. Action & Update</p>
                  </dt>
                  <dd className="mt-2 ml-16 text-base text-gray-500">
                    Track the progress in real-time as authorities verify and resolve the issue.
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Report Section */}
        <div id="report" className="py-16 bg-white overflow-hidden lg:py-24">
          <div className="relative max-w-xl mx-auto px-4 sm:px-6 lg:px-8 lg:max-w-7xl">
            <div className="relative">
              <h2 className="text-center text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl mb-12">
                Submit a Report
              </h2>
              <div className="max-w-2xl mx-auto">
                <ReportForm />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Posts Section */}
        <div id="recent" className="py-16 bg-gray-50 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-base text-blue-600 font-semibold tracking-wide uppercase">Community Feed</h2>
              <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                Recent Reports
              </p>
              <p className="mt-4 max-w-2xl text-xl text-gray-500 mx-auto">
                See what your neighbors are reporting. Stay informed about issues in your area.
              </p>
            </div>
            <RecentPosts />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <span className="text-2xl font-bold">CivicFix</span>
            <p className="text-gray-400">© 2024 CivicFix. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
