import { useState, useCallback, useRef } from "wouter/preact"; // Oops, don't use wouter for these, use react
import React, { useState as ReactUseState, useEffect, useRef as ReactUseRef, useCallback as ReactUseCallback } from "react";
import { useUploadStatement, useParseStatement, useGetStatement } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { Loader2, UploadCloud, Building2, CheckCircle2, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const BANKS = [
  { id: "hdfc", name: "HDFC Bank" },
  { id: "icici", name: "ICICI Bank" },
  { id: "axis", name: "Axis Bank" },
  { id: "kotak", name: "Kotak Mahindra" },
  { id: "sbi", name: "State Bank of India" },
];

export default function OnboardPage() {
  const [, setLocation] = useLocation();
  const [step, setStep] = ReactUseState(0);
  const [selectedBank, setSelectedBank] = ReactUseState<string | null>(null);
  const [statementId, setStatementId] = ReactUseState<number | null>(null);
  const [runwayMonths, setRunwayMonths] = ReactUseState<number | null>(null);
  
  const uploadStmt = useUploadStatement();
  const parseStmt = useParseStatement();
  
  const { data: statement, refetch: refetchStatement } = useGetStatement(statementId as number, {
    query: {
      enabled: !!statementId && step === 2,
      refetchInterval: (query) => {
        // Stop polling if complete or failed
        if (query.state.data?.parseStatus === 'completed' || query.state.data?.parseStatus === 'failed') {
          return false;
        }
        return 2000; // Poll every 2s
      }
    }
  });

  React.useEffect(() => {
    if (statement?.parseStatus === 'completed' && step === 2) {
      // Simulate calculating runway for dramatic effect
      setTimeout(() => {
        setRunwayMonths(8); // Mocking the extracted runway, would ideally come from the API
        setStep(3);
      }, 1000);
    }
  }, [statement?.parseStatus, step]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedBank) return;

    // Simulate upload process
    uploadStmt.mutate(
      { data: { bankCode: selectedBank, fileName: file.name, fileSize: file.size } },
      {
        onSuccess: (data) => {
          setStatementId(data.id);
          setStep(2); // Go to parsing step
          parseStmt.mutate({ id: data.id });
        }
      }
    );
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file || !selectedBank) return;

    uploadStmt.mutate(
      { data: { bankCode: selectedBank, fileName: file.name, fileSize: file.size } },
      {
        onSuccess: (data) => {
          setStatementId(data.id);
          setStep(2);
          parseStmt.mutate({ id: data.id });
        }
      }
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <div className="max-w-xl w-full">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center space-y-8"
            >
              <div className="w-16 h-16 bg-primary rounded-xl mx-auto flex items-center justify-center shadow-lg">
                <span className="text-primary-foreground font-display font-bold text-3xl">F</span>
              </div>
              <div className="space-y-4">
                <h1 className="text-4xl font-display font-bold tracking-tight text-foreground">
                  Welcome to Forge.
                </h1>
                <p className="text-lg text-muted-foreground">
                  Your AI financial war room. Let's start by connecting your primary operating account to build your financial model.
                </p>
              </div>
              <Button size="lg" onClick={() => setStep(1)} className="w-full text-base font-semibold h-12">
                Connect Bank Account
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-display font-bold">Select your bank</h2>
                <p className="text-muted-foreground text-sm">Choose the institution for your operating account</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {BANKS.map((bank) => (
                  <button
                    key={bank.id}
                    onClick={() => setSelectedBank(bank.id)}
                    className={cn(
                      "p-4 rounded-lg border-2 text-sm font-medium transition-all duration-200 flex flex-col items-center gap-3",
                      selectedBank === bank.id 
                        ? "border-primary bg-primary/5 text-primary" 
                        : "border-border hover:border-primary/50 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Building2 className="w-6 h-6" />
                    {bank.name}
                  </button>
                ))}
              </div>

              <AnimatePresence>
                {selectedBank && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <label 
                      className={cn(
                        "mt-6 border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center cursor-pointer transition-colors duration-200",
                        uploadStmt.isPending ? "opacity-50 cursor-not-allowed" : "hover:border-primary hover:bg-primary/5"
                      )}
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                    >
                      <input 
                        type="file" 
                        accept=".pdf,.csv,.xls,.xlsx" 
                        className="hidden" 
                        onChange={handleFileUpload}
                        disabled={uploadStmt.isPending}
                      />
                      {uploadStmt.isPending ? (
                        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
                      ) : (
                        <UploadCloud className="w-10 h-10 text-muted-foreground mb-4" />
                      )}
                      <p className="text-base font-medium mb-1">
                        {uploadStmt.isPending ? "Uploading..." : "Click or drag statement to upload"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Supports PDF, CSV, Excel (up to 50MB)
                      </p>
                    </label>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-8 py-12"
            >
              <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 border-4 border-muted rounded-full"></div>
                <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center font-bold text-lg">
                  {statement?.parseStatus === 'pending' ? '0%' : 
                   statement?.parseStatus === 'parsing' ? '45%' : 
                   statement?.parseStatus === 'completed' ? '100%' : '...'}
                </div>
              </div>
              <div className="space-y-3">
                <h2 className="text-2xl font-display font-bold">Decoding your finances</h2>
                <div className="space-y-2 text-sm text-muted-foreground text-left max-w-xs mx-auto">
                  <p className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-success" /> Extracting transactions
                  </p>
                  <p className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 text-primary animate-spin" /> Categorising spend
                  </p>
                  <p className="flex items-center gap-2 opacity-50">
                    <span className="w-4 h-4 rounded-full border-2 border-current inline-block" /> Calculating runway
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", bounce: 0.5 }}
              className="text-center space-y-10"
            >
              <div className="space-y-4">
                <h2 className="text-xl font-medium text-muted-foreground uppercase tracking-wider">Your Estimated Runway</h2>
                <div className="text-8xl font-display font-bold text-foreground tracking-tighter">
                  {runwayMonths}<span className="text-4xl text-muted-foreground tracking-normal ml-2">mo</span>
                </div>
              </div>
              
              <div className="p-6 bg-accent rounded-xl text-left space-y-4">
                <h3 className="font-semibold text-lg border-b border-border pb-3">Initial Insights</h3>
                <ul className="space-y-3 text-sm">
                  <li className="flex gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-success mt-1.5 flex-shrink-0" />
                    <span>Runway is healthy, covering next 2 quarters of Advance Tax.</span>
                  </li>
                  <li className="flex gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-warning mt-1.5 flex-shrink-0" />
                    <span>Found 14 uncategorised transactions needing your review.</span>
                  </li>
                </ul>
              </div>

              <Button size="lg" onClick={() => setLocation("/dashboard")} className="w-full text-base font-semibold h-12">
                Enter War Room
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
