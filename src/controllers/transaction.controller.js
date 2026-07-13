
const transactonModel = require("../models/transaction.model");
const ledgerModel = require("../models/ledger.model");
const accountModel = require("../models/account.model");
const transactionModel = require("../models/transaction.model");
const mongoose = require("mongoose");

async function createTransaction(req,res) {
    const {fromAccount , toAccount , amount , idempotencyKey } = req.body;

    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
       return  res.status(400).json({
            message : "fromAccount toAccount amount and idempotencyKey are required"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        _id : fromAccount,
    })

    const toUserAccount = await accountModel.findOne({
        _id : toAccount,
    })

    if(!fromUserAccount || !toUserAccount){
        return res.status(400).json({
            message:"invaild fromAccount or toAccount"
        })
    }
    const isTransactionAlreadyExist = await transactionModel.findOne({
        idempotencyKey:idempotencyKey
    })
    if(isTransactionAlreadyExist){
        if(isTransactionAlreadyExist.status === "COMPLETED"){
           return res.status(400).json({
                message :"transaction already processes",
                transaction :isTransactionAlreadyExist
            })
        }
    }
    if(isTransactionAlreadyExist.status === "PENDING"){
    return res.status(200).json({
        message : "transaction is still processing"
       })
    }
    if(isTransactionAlreadyExist.status === "FAILED"){
      return res.status(500).json({
        message : "transaction processing  is failed"
       })
    }
     if(isTransactionAlreadyExist.status === "REVERSE"){
     return res.status(500).json({
        message : "transaction was reverse back"
       })
    }
    if(fromUserAccount.status === "ACTIVE" || toUserAccount.status === "ACTIVE"){
            return res.status(400).json({
                message:"both account are active to process transaction"
            })
    }
    const balance = await fromUserAccount.getbalance();
    if(balance < amount ){
        return res.status(400).json({
            message:`insufficient balance. current blance is ${balance}.and requested amount is this ${amount} `
        })
    }
    const session = await mongoose.startSession()
    session.startTransaction()
    const transaction = (await transactionModel.create({
        fromAccount,
        toAccount,
        amount,
        idempotencyKey,
        status:"PENDING"
    },{session}))[0]
    
    const debitLedgerEntry =await ledgerModel.create([{
         account : fromAccount,
         amount : amount,
         transaction:transaction._id,
         type : "DEBIT",
    }],{session})
    const creditLedgerEntry = await ledgerModel.create([{
         account : toAccount,
         amount : amount,
         transaction:transaction._id,
         type : "CREDIT",

    }],{session})

    transaction.status = "COMPLETED"
    await transactionModel.findOneAndUpdate(
        {_id:transaction._id},
        {status:"COMPLETED"},
        {session}
    )

    await session.commitTransaction()
    session.endSession()
}





async function createInitialFundsTransaction(req,res){
    const {toAccount,amount,idempotencyKey} = req.body;
     if(!amount|| !toAccount ||  !idempotencyKey){
       return  res.status(400).json({
            message : "amonut toAccount and idempotencyKey are required"
        })
    }

    const toUserAccount = await accountModel.findOne({
        _id : toAccount,
    })
    
     if( !toUserAccount){
        return res.status(400).json({
            message:"invaild  toAccount"
        })
     const fromUserAccount = await accountModel.findOne({
        systemUser : true,
        user :req.user._id,
     })
     if(!fromUserAccount){
        return res.status(400).json({
            message: "system user account not found"
        })
     }
     const session = await mongoose.startSession()
    session.startTransaction()
    const transaction = new  transactionModel({
        fromAccount:fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status:"PENDING"
    })
    const debitLedgerEntry = await ledgerModel.create([{
         account : fromUserAccount._id,
         amount : amount,
         transaction:transaction._id,
         type : "DEBIT",
    }],{session})

     const creditLedgerEntry = await ledgerModel.create([{
         account : toAccount,
         amount : amount,
         transaction:transaction._id,
         type : "CREDIT",

    }],{session})

      transaction.status = "COMPLETED"
    await transaction.save({session})

    await session.commitTransaction()
    session.endSession()
    return res.status(201).json({
        message:"initial fund transaction completely succesfully",
        transaction:transaction
    })
}
}
module.exports = {
    createTransaction,
    createInitialFundsTransaction
}