"use client";

import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { MoveRight, Zap, Code, Shield, GitBranch } from "lucide-react";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative w-full py-20 md:py-32 overflow-hidden flex flex-col items-center">
      {/* Background Gradients */}
      <div className="absolute top-0 -z-10 h-full w-full bg-white dark:bg-black">
        <div className="absolute bottom-auto left-auto right-0 top-0 h-[500px] w-[500px] -translate-x-[30%] translate-y-[20%] rounded-full bg-[rgba(173,109,244,0.5)] opacity-50 blur-[80px] dark:bg-[rgba(120,119,198,0.3)]"></div>
      </div>

      <div className="container px-4 md:px-6 z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          <h1 className="text-5xl font-extrabold tracking-tighter sm:text-6xl md:text-7xl lg:text-8xl bg-clip-text text-transparent bg-gradient-to-b from-black to-gray-600 dark:from-white dark:to-gray-500">
            Ship code at the <br /> speed of thought.
          </h1>
          <p className="mx-auto max-w-[700px] text-gray-500 dark:text-gray-400 md:text-xl/relaxed lg:text-2xl/relaxed">
            RepoForge AI connects your repository to a swarm of autonomous agents that research, code, and test for you.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/login">
              <Button size="lg" className="h-14 px-8 text-lg rounded-full">
                Get Started for Free <MoveRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Button variant="outline" size="lg" className="h-14 px-8 text-lg rounded-full border-gray-300 dark:border-gray-800">
              Read Documentation
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function Features() {
  const features = [
    { title: "Autonomous Planning", icon: Zap, description: "Agents break down complex requests into actionable steps." },
    { title: "Deep Context RAG", icon: Code, description: "Indexes your entire codebase, documentation, and PR history." },
    { title: "Isolated Sandbox", icon: Shield, description: "All code execution happens in secure, temporary Docker containers." },
    { title: "GitHub Workflow", icon: GitBranch, description: "Automated branch creation, commits, and pull requests." },
  ];

  return (
    <section id="features" className="w-full py-20 bg-gray-50 dark:bg-zinc-950 border-y border-gray-200 dark:border-zinc-900">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 shadow-sm"
            >
              <f.icon className="h-10 w-10 mb-4 text-purple-600 dark:text-purple-400" />
              <h3 className="text-xl font-bold mb-2">{f.title}</h3>
              <p className="text-gray-500 dark:text-gray-400">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
